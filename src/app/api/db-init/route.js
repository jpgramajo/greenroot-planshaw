import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";

export async function GET(request) {
  try {
    if (!db) {
      return Response.json(
        {
          success: false,
          error:
            "Cloudflare D1 Database binding 'DB' not detected. Run cf-typegen and verify wrangler.jsonc.",
        },
        { status: 500 },
      );
    }

    // 1. Auto-instantiate SQLite structures if they do not exist
    // This allows zero-configuration setup for D1 in both local development and cloud deploys!
    await db.batch([
      // Clients
      db.prepare(`
        CREATE TABLE IF NOT EXISTS clients (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL,
          address TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'active',
          balance REAL NOT NULL DEFAULT 0.0,
          notes TEXT,
          latitude REAL NOT NULL DEFAULT 50.0,
          longitude REAL NOT NULL DEFAULT 50.0
        );
      `),
      db.prepare(
        `CREATE INDEX IF NOT EXISTS idx_clients_email ON clients(email);`,
      ),
      // Jobs
      db.prepare(`
        CREATE TABLE IF NOT EXISTS jobs (
          id TEXT PRIMARY KEY,
          clientId TEXT NOT NULL,
          clientName TEXT NOT NULL,
          date TEXT NOT NULL,
          time TEXT NOT NULL,
          serviceType TEXT NOT NULL,
          price REAL NOT NULL,
          assignedCrew TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'Scheduled',
          notes TEXT
        );
      `),
      db.prepare(`CREATE INDEX IF NOT EXISTS idx_jobs_date ON jobs(date);`),
      // Transactions ledger
      db.prepare(`
        CREATE TABLE IF NOT EXISTS transactions (
          id TEXT PRIMARY KEY,
          type TEXT NOT NULL,
          amount REAL NOT NULL,
          date TEXT NOT NULL,
          category TEXT NOT NULL,
          description TEXT NOT NULL
        );
      `),
      db.prepare(
        `CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);`,
      ),
      // Team notes
      db.prepare(`
        CREATE TABLE IF NOT EXISTS notes (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          content TEXT NOT NULL,
          date TEXT NOT NULL,
          category TEXT NOT NULL,
          author TEXT NOT NULL,
          priority TEXT NOT NULL DEFAULT 'medium'
        );
      `),
      // Dynamic Landing Config
      db.prepare(`
        CREATE TABLE IF NOT EXISTS landing_config (
          id TEXT PRIMARY KEY,
          companyName TEXT NOT NULL,
          heroTitle TEXT NOT NULL,
          heroSubtitle TEXT NOT NULL,
          phone TEXT NOT NULL,
          email TEXT NOT NULL,
          address TEXT NOT NULL,
          imagePreset TEXT NOT NULL DEFAULT 'preset1',
          servicesJson TEXT NOT NULL,
          reviewsJson TEXT NOT NULL,
          footerAbout TEXT NOT NULL DEFAULT 'Serving estate clients across the Palm Beaches with custom architectural landscapes, botanical integrity, and meticulous care schedules.',
          footerContactHeading TEXT NOT NULL DEFAULT 'Contact Curators',
          footerPortalHeading TEXT NOT NULL DEFAULT 'Workspace Portals',
          footerPortalDescription TEXT NOT NULL DEFAULT 'Landscaping operators, project designers, and technicians can access task routers here.',
          formBadge TEXT NOT NULL DEFAULT 'White-Glove Estate Scheduling',
          formTitle TEXT NOT NULL DEFAULT 'Request Premium Consultation',
          formDescription TEXT NOT NULL DEFAULT 'Fill out the private briefing below. Our curators will review your property assets and schedule a dynamic landscape evaluation.'
        );
      `),

      // Users and RBAC
      db.prepare(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT NOT NULL UNIQUE,
          password TEXT NOT NULL,
          name TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'crew',
          avatar TEXT
        );
      `),
      db.prepare(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);`),

      // Custom Roles & On-Demand Permissions Table
      db.prepare(`
        CREATE TABLE IF NOT EXISTS custom_roles (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          permissions TEXT NOT NULL,
          isSystem INTEGER NOT NULL DEFAULT 0
        );
      `),

      // Public Service Requests Table
      db.prepare(`
        CREATE TABLE IF NOT EXISTS service_requests (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL,
          address TEXT NOT NULL,
          serviceType TEXT NOT NULL,
          notes TEXT,
          status TEXT NOT NULL DEFAULT 'pending',
          date TEXT NOT NULL
        );
      `),
    ]);

    // Check and seed roles if table is empty
    const rolesCount = await db
      .prepare("SELECT count(*) as count FROM custom_roles")
      .first()
      .catch(() => ({ count: 0 }));
    if (!rolesCount || rolesCount.count === 0) {
      const adminPerms = JSON.stringify([
        "/dashboard",
        "/dashboard/calendar",
        "/dashboard/contacts",
        "/dashboard/map",
        "/dashboard/notes",
        "/dashboard/estimator",
        "/dashboard/accounting",
        "/dashboard/landing-customizer",
        "/dashboard/team",
      ]);
      const crewPerms = JSON.stringify([
        "/dashboard",
        "/dashboard/calendar",
        "/dashboard/contacts",
        "/dashboard/map",
        "/dashboard/notes",
      ]);

      await db.batch([
        db
          .prepare(
            "INSERT INTO custom_roles (id, name, permissions, isSystem) VALUES ('admin', 'Director', ?, 1)",
          )
          .bind(adminPerms),
        db
          .prepare(
            "INSERT INTO custom_roles (id, name, permissions, isSystem) VALUES ('crew', 'Field Lead', ?, 1)",
          )
          .bind(crewPerms),
      ]);
    }

    // Check and seed users if table is empty
    const usersCount = await db
      .prepare("SELECT count(*) as count FROM users")
      .first()
      .catch(() => ({ count: 0 }));
    if (!usersCount || usersCount.count === 0) {
      const adminPw = await hashPassword("admin123");
      const crewPw = await hashPassword("crew123");
      await db.batch([
        db
          .prepare(
            "INSERT OR IGNORE INTO users VALUES ('u1', 'admin@greendesk.com', ?, 'Jared Vance', 'admin', '/avatars/jared.jpg')",
          )
          .bind(`${adminPw.salt}:${adminPw.hash}`),
        db
          .prepare(
            "INSERT OR IGNORE INTO users VALUES ('u2', 'crew@greendesk.com', ?, 'Carlos Ortega', 'crew', '/avatars/carlos.jpg')",
          )
          .bind(`${crewPw.salt}:${crewPw.hash}`),
      ]);
    }

    // Dynamic auto-migration: convert legacy passwords (no colon) to PBKDF2 hashes
    const existingUsers = await db
      .prepare("SELECT id, password FROM users")
      .all();
    if (existingUsers && existingUsers.results) {
      for (const u of existingUsers.results) {
        if (
          u.password &&
          typeof u.password === "string" &&
          !u.password.includes(":")
        ) {
          const secure = await hashPassword(u.password);
          await db
            .prepare("UPDATE users SET password = ? WHERE id = ?")
            .bind(`${secure.salt}:${secure.hash}`, u.id)
            .run();
        }
      }
    }

    // Check if other seeding is required (if tables are empty)
    const clientsCount = await db
      .prepare("SELECT count(*) as count FROM clients")
      .first();
    let seeded = false;

    if (clientsCount && clientsCount.count === 0) {
      seeded = true;

      // Seed Clients
      await db.batch([
        db.prepare(
          "INSERT INTO clients VALUES ('c1', 'Arthur Pendelton', 'arthur.pendelton@palmbeach.com', '+1 (561) 555-3210', '128 Via Lago, Palm Beach, FL 33480', 'active', 450.0, 'Elegant St. Augustine lawn. Needs careful trimming around the marble fountains.', 26.6908, -80.0378)",
        ),
        db.prepare(
          "INSERT INTO clients VALUES ('c2', 'Genevieve Dubois', 'g.dubois@villas.net', '+1 (561) 555-8947', '410 Sea Spray Ave, Palm Beach, FL 33480', 'active', 0.0, 'Japanese Zen Garden setup. Handle exotic moss with precision. Pruning is monthly.', 26.7180, -80.0345)",
        ),
        db.prepare(
          "INSERT INTO clients VALUES ('c3', 'Victoria Vanderbilt', 'victoria@vanderbilt-estates.com', '+1 (561) 555-7711', '89 Ocean Drive, Palm Beach, FL 33480', 'active', 1200.0, 'Lush tropical palm tree configuration. Spraying of pesticide required quarterly.', 26.6995, -80.0360)",
        ),
        db.prepare(
          "INSERT INTO clients VALUES ('c4', 'Harrison Ford', 'harrison@canyonoaks.org', '+1 (561) 555-0987', '105 Country Club Road, West Palm Beach, FL 33401', 'inactive', 0.0, 'Standard turf mowing. Seasonal contract.', 26.7210, -80.0650)",
        ),
      ]);

      // Seed Service Requests
      await db.batch([
        db.prepare(
          "INSERT INTO service_requests VALUES ('req1', 'Marcus Sterling', 'marcus.sterling@pb.com', '+1 (561) 555-4921', '250 Royal Palm Way, Palm Beach, FL 33480', 'Artisan Lawn Scapery & Care', 'Large backyard lawn overlooking the water. Wants organic fertilization.', 'pending', '2026-05-24')",
        ),
        db.prepare(
          "INSERT INTO service_requests VALUES ('req2', 'Sophia Loren', 'sophia@lorenresidences.com', '+1 (561) 555-1234', '150 Ocean Blvd, Palm Beach, FL 33480', 'Luxury Foliage & Palm Pruning', 'Need mature coconut palms pruned and shaped before high wind season.', 'pending', '2026-05-24')",
        ),
      ]);

      // Seed Jobs
      const todayStr = new Date().toISOString().split("T")[0];
      const tomorrowStr = new Date(Date.now() + 86400000)
        .toISOString()
        .split("T")[0];
      await db.batch([
        db
          .prepare(
            "INSERT INTO jobs VALUES ('j1', 'c1', 'Arthur Pendelton', ?, '08:30 AM', 'Premium Mow & Edge', 150.0, 'Carlos Ortega', 'Scheduled', 'Use light lawnmower. Edge very tightly around pool terrace.')",
          )
          .bind(todayStr),
        db
          .prepare(
            "INSERT INTO jobs VALUES ('j2', 'c3', 'Victoria Vanderbilt', ?, '11:00 AM', 'Palm Tree Pruning & Feeding', 650.0, 'Carlos Ortega', 'In Progress', 'Bring hydraulic pruning shears. Spray organic liquid fertilizer.')",
          )
          .bind(todayStr),
        db
          .prepare(
            "INSERT INTO jobs VALUES ('j3', 'c2', 'Genevieve Dubois', ?, '09:00 AM', 'Zen Garden Restoration', 450.0, 'Jared Vance', 'Scheduled', 'Rake premium white sand in waves. Prune Bonsai pines.')",
          )
          .bind(tomorrowStr),
      ]);

      // Seed Transactions
      await db.batch([
        db.prepare(
          "INSERT INTO transactions VALUES ('t1', 'income', 150.0, '2026-05-20', 'Client Payment', 'Invoiced Job: Arthur Pendelton - Lawn maintenance')",
        ),
        db.prepare(
          "INSERT INTO transactions VALUES ('t2', 'expense', 85.0, '2026-05-21', 'Fuel', 'Gasoline for commercial lawnmowers and Ford F-250 truck')",
        ),
        db.prepare(
          "INSERT INTO transactions VALUES ('t3', 'income', 950.0, '2026-05-22', 'Client Payment', 'Invoiced Job: Victoria Vanderbilt - Sod laying & irrigation check')",
        ),
        db.prepare(
          "INSERT INTO transactions VALUES ('t4', 'expense', 320.0, '2026-05-23', 'Plants & Mulch', '30 bags of organic black mulch & 5 premium hibiscus plants')",
        ),
        db.prepare(
          "INSERT INTO transactions VALUES ('t5', 'expense', 150.0, '2026-05-24', 'Labor', 'Helper premium wage - Day shift support')",
        ),
      ]);

      // Seed Notes
      await db.batch([
        db.prepare(
          "INSERT INTO notes VALUES ('n1', 'Truck #3 Gearbox Issue', 'Transmission slipping slightly when reversing under load. Avoid hauling the heavy landscape trailer with Truck #3 until inspected by the mechanic on Thursday.', '2026-05-23', 'Equipment', 'Carlos Ortega', 'high')",
        ),
        db.prepare(
          "INSERT INTO notes VALUES ('n2', 'Rain safety warnings', 'Weather model shows tropical storm potential starting Tuesday. Remember to store all power tools securely in lockboxes, wear anti-slip boots, and do not prune trees near overhead power lines in wet conditions.', '2026-05-24', 'Safety', 'Jared Vance', 'urgent')",
        ),
        db.prepare(
          "INSERT INTO notes VALUES ('n3', 'Vanderbilt Sod Watering Routine', 'Make sure the automated sprinkler system is set to run for 25 minutes daily at 4:30 AM for the new Bermuda sod to take root properly.', '2026-05-24', 'Operations', 'Carlos Ortega', 'medium')",
        ),
      ]);

      // Seed Website Configuration
      const servicesJson = JSON.stringify([
        {
          id: "s1",
          title: "Artisan Lawn Scapery & Care",
          description:
            "Laser-straight lawn mowing, meticulous edging, weed prevention, organic fertilization, and micro-nutrient soil feeding tailored for luxury estates.",
          price: "$150 / Visit",
        },
        {
          id: "s2",
          title: "Luxury Foliage & Palm Pruning",
          description:
            "Professional, safe pruning of tropical plants and palms. Bring structural beauty, health, and wind resilience to premium trees.",
          price: "$450 / Project",
        },
        {
          id: "s3",
          title: "Sod Installation & Soil Care",
          description:
            "Full soil diagnostics, preparation, laser leveling, and laying of Florida-native premium turf (St. Augustine or Bermuda) with custom grading.",
          price: "$1.50 / Sq Ft",
        },
        {
          id: "s4",
          title: "Architectural Exterior Lighting",
          description:
            "Installation of ultra-low voltage copper pathlights, up-lighting for magnificent oaks, and intelligent smartphone-controlled landscape optics.",
          price: "$850 / System",
        },
      ]);

      const reviewsJson = JSON.stringify([
        {
          id: "r1",
          name: "Elizabeth Montgomery",
          rating: 5,
          text: "The Vance crew transformed our oceanfront lawn into an absolute paradise. Meticulous, professional, and unparalleled design aesthetics.",
          location: "Palm Beach, FL",
        },
        {
          id: "r2",
          name: "Marcus Vance Sr.",
          rating: 5,
          text: "Outstanding attention to detail. Our Japanese garden is raked to perfection and maintained with deep respect for the exotic plantings.",
          location: "Manalapan, FL",
        },
      ]);

      await db
        .prepare(
          `
        INSERT INTO landing_config VALUES (
          'current_config', 
          'Vance Premium Landscaping', 
          'Sculpting Elite Outdoor Masterpieces', 
          'Exclusive garden designs, meticulous lawn care, and customized outdoor luxury maintenance for high-end coastal estates in South Florida.', 
          '+1 (561) 555-0192', 
          'curator@vancelandscaping.com', 
          '1024 Ocean Drive, Palm Beach, FL 33480', 
          'preset1', 
          ?, 
          ?,
          'Serving estate clients across the Palm Beaches with custom architectural landscapes, botanical integrity, and meticulous care schedules.',
          'Contact Curators',
          'Workspace Portals',
          'Landscaping operators, project designers, and technicians can access task routers here.',
          'White-Glove Estate Scheduling',
          'Request Premium Consultation',
          'Fill out the private briefing below. Our curators will review your property assets and schedule a dynamic landscape evaluation.'
        )
      `,
        )
        .bind(servicesJson, reviewsJson)
        .run();
    }

    // Dynamic auto-migration: scan and convert legacy 2D mock grid coordinates (latitude > 30) to actual Florida GPS coordinates
    const clientsToMigrate = await db
      .prepare("SELECT id, latitude, longitude FROM clients")
      .all();
    if (clientsToMigrate && clientsToMigrate.results) {
      for (const client of clientsToMigrate.results) {
        if (client.latitude > 30.0) {
          // Map 0-100 X/Y grid coordinates to Palm Beach Florida GPS Lat/Lng bounds
          const x = client.longitude; // X mapped to longitude
          const y = client.latitude; // Y mapped to latitude
          const realLng = -80.08 + (x / 100.0) * 0.06;
          const realLat = 26.6 + (y / 100.0) * 0.2;
          await db
            .prepare(
              "UPDATE clients SET latitude = ?, longitude = ? WHERE id = ?",
            )
            .bind(realLat, realLng, client.id)
            .run();
        }
      }
    }

    // 3. Fetch full unified seeded data from database to verify and return in one optimized roundtrip
    const clients = await db.prepare("SELECT * FROM clients").all();
    const jobs = await db.prepare("SELECT * FROM jobs").all();
    const transactions = await db
      .prepare("SELECT * FROM transactions ORDER BY date DESC")
      .all();
    const notes = await db.prepare("SELECT * FROM notes").all();
    const users = await db
      .prepare("SELECT id, email, name, role, avatar FROM users")
      .all();
    const customRoles = await db.prepare("SELECT * FROM custom_roles").all();
    const landingConfig = await db
      .prepare("SELECT * FROM landing_config WHERE id = 'current_config'")
      .first();
    const serviceRequests = await db
      .prepare("SELECT * FROM service_requests ORDER BY date DESC")
      .all();

    return Response.json({
      success: true,
      seeded,
      data: {
        clients: clients.results,
        jobs: jobs.results,
        transactions: transactions.results,
        notes: notes.results,
        users: users.results,
        roles: customRoles.results,
        landingConfig,
        serviceRequests: serviceRequests.results,
      },
    });
  } catch (error) {
    return Response.json(
      {
        success: false,
        error: error.message || "An unexpected error occurred during D1 setup.",
      },
      { status: 500 },
    );
  }
}
