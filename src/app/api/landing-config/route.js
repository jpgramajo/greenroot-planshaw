import { db } from "@/lib/db";

// GET: Fetch the current dynamic public landing layout settings
export async function GET() {
  try {
    const result = await db
      .prepare("SELECT * FROM landing_config WHERE id = 'current_config'")
      .first();
    if (!result) {
      return Response.json(
        {
          error:
            "Dynamic website configuration not initialized. Call /api/db-init first.",
        },
        { status: 404 },
      );
    }

    // Parse JSON lists safely
    const landingConfig = {
      ...result,
      services: JSON.parse(result.servicesJson || "[]"),
      reviews: JSON.parse(result.reviewsJson || "[]"),
    };

    return Response.json(landingConfig);
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to fetch landing layout." },
      { status: 500 },
    );
  }
}

// POST: Update landing layout configurations
export async function POST(request) {
  try {
    const body = await request.json();

    const {
      companyName,
      heroTitle,
      heroSubtitle,
      phone,
      email,
      address,
      imagePreset,
      services,
      reviews,
      footerAbout,
      footerContactHeading,
      footerPortalHeading,
      footerPortalDescription,
      formBadge,
      formTitle,
      formDescription,
    } = body;

    if (
      !companyName ||
      !heroTitle ||
      !heroSubtitle ||
      !phone ||
      !email ||
      !address
    ) {
      return Response.json(
        { error: "Required branding variables missing." },
        { status: 400 },
      );
    }

    // Gracefully add new columns in case this is an existing deployed DB
    const newCols = [
      ["footerAbout", "TEXT NOT NULL DEFAULT ''"],
      ["footerContactHeading", "TEXT NOT NULL DEFAULT ''"],
      ["footerPortalHeading", "TEXT NOT NULL DEFAULT ''"],
      ["footerPortalDescription", "TEXT NOT NULL DEFAULT ''"],
      ["formBadge", "TEXT NOT NULL DEFAULT ''"],
      ["formTitle", "TEXT NOT NULL DEFAULT ''"],
      ["formDescription", "TEXT NOT NULL DEFAULT ''"],
    ];
    for (const [col, def] of newCols) {
      try {
        await db
          .prepare(`ALTER TABLE landing_config ADD COLUMN ${col} ${def}`)
          .run();
      } catch (_) {
        // Column already exists — safe to ignore
      }
    }

    // Prepare fields
    const servicesJson = services ? JSON.stringify(services) : "[]";
    const reviewsJson = reviews ? JSON.stringify(reviews) : "[]";

    await db
      .prepare(
        `
      INSERT OR REPLACE INTO landing_config (
        id, companyName, heroTitle, heroSubtitle, phone, email, address, imagePreset, servicesJson, reviewsJson,
        footerAbout, footerContactHeading, footerPortalHeading, footerPortalDescription,
        formBadge, formTitle, formDescription
      ) VALUES ('current_config', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
      )
      .bind(
        companyName,
        heroTitle,
        heroSubtitle,
        phone,
        email,
        address,
        imagePreset || "preset1",
        servicesJson,
        reviewsJson,
        footerAbout ||
          "Serving estate clients across the Palm Beaches with custom architectural landscapes, botanical integrity, and meticulous care schedules.",
        footerContactHeading || "Contact Curators",
        footerPortalHeading || "Workspace Portals",
        footerPortalDescription ||
          "Landscaping operators, project designers, and technicians can access task routers here.",
        formBadge || "White-Glove Estate Scheduling",
        formTitle || "Request Premium Consultation",
        formDescription ||
          "Fill out the private briefing below. Our curators will review your property assets and schedule a dynamic landscape evaluation.",
      )
      .run();

    // Fetch and return updated config
    const result = await db
      .prepare("SELECT * FROM landing_config WHERE id = 'current_config'")
      .first();
    const updatedConfig = {
      ...result,
      services: JSON.parse(result.servicesJson || "[]"),
      reviews: JSON.parse(result.reviewsJson || "[]"),
    };

    return Response.json({ success: true, landingConfig: updatedConfig });
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to publish branding adjustments." },
      { status: 500 },
    );
  }
}
