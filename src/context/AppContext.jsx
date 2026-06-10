"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

const AppContext = createContext(undefined);

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [clients, setClients] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [notes, setNotes] = useState([]);
  const [serviceRequests, setServiceRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [landingConfig, setLandingConfig] = useState({
    companyName: "Vance Premium Landscaping",
    heroTitle: "Sculpting Elite Outdoor Masterpieces",
    heroSubtitle:
      "Exclusive garden designs, meticulous lawn care, and customized outdoor luxury maintenance for high-end coastal estates in South Florida.",
    phone: "+1 (561) 555-0192",
    email: "curator@vancelandscaping.com",
    address: "1024 Ocean Drive, Palm Beach, FL 33480",
    imagePreset: "preset1",
    footerAbout:
      "Serving estate clients across the Palm Beaches with custom architectural landscapes, botanical integrity, and meticulous care schedules.",
    footerContactHeading: "Contact Curators",
    footerPortalHeading: "Workspace Portals",
    footerPortalDescription:
      "Landscaping operators, project designers, and technicians can access task routers here.",
    formBadge: "White-Glove Estate Scheduling",
    formTitle: "Request Premium Consultation",
    formDescription:
      "Fill out the private briefing below. Our curators will review your property assets and schedule a dynamic landscape evaluation.",
    services: [],
    reviews: [],
  });

  const syncDatabase = useCallback(async () => {
    try {
      const response = await fetch("/api/db-init");
      const result = await response.json();
      if (result.success && result.data) {
        setClients(result.data.clients || []);
        setJobs(result.data.jobs || []);
        setTransactions(result.data.transactions || []);
        setNotes(result.data.notes || []);
        setServiceRequests(result.data.serviceRequests || []);
        setUsers(result.data.users || []);
        if (result.data.roles) {
          const parsedRoles = result.data.roles.map((r) => ({
            id: r.id,
            name: r.name,
            permissions:
              typeof r.permissions === "string"
                ? JSON.parse(r.permissions)
                : r.permissions,
            isSystem: r.isSystem === 1,
          }));
          setRoles(parsedRoles);
        }
        if (result.data.landingConfig) {
          setLandingConfig({
            ...result.data.landingConfig,
            services: JSON.parse(
              result.data.landingConfig.servicesJson || "[]",
            ),
            reviews: JSON.parse(result.data.landingConfig.reviewsJson || "[]"),
          });
        }
      }
    } catch (err) {
      console.error("Failed to synchronize database:", err);
    }
  }, []);

  useEffect(() => {
    // Restore user from cookie-backed session (via /api/auth/me)
    let mounted = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "same-origin" });
        const data = await res.json();
        if (mounted && data.success && data.user) {
          setCurrentUser(data.user);
        }
      } catch {
        // silently ignore network errors on auth restore
      } finally {
        if (mounted) setIsLoadingAuth(false);
      }
      // Sync data regardless of auth state
      await syncDatabase();
    })();
    return () => {
      mounted = false;
    };
  }, [syncDatabase]);

  // ─── Auth ───
  const login = async (email, password) => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "same-origin",
      });
      const result = await response.json();
      if (result.success && result.user) {
        setCurrentUser(result.user);
        return true;
      }
    } catch (err) {
      console.error("Login failed:", err);
    }
    return false;
  };

  const logout = async () => {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
    });
    setCurrentUser(null);
    window.location.href = "/";
  };

  const changePassword = async (currentPassword, newPassword) => {
    if (!currentUser) throw new Error("No active authenticated session.");
    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
        credentials: "same-origin",
      });
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error || "Failed to update password.");
      }
    } catch (err) {
      console.error("Failed to change password:", err);
      throw err;
    }
  };

  // ─── Clients ───
  const addClient = async (newClient) => {
    try {
      const response = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newClient),
      });
      const result = await response.json();
      if (result.success && result.client) {
        setClients((prev) => [result.client, ...prev]);
      }
    } catch (err) {
      console.error("Failed to append client node in D1.", err);
    }
  };

  const updateClient = async (id, updatedFields) => {
    try {
      const response = await fetch("/api/clients", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updatedFields }),
      });
      const result = await response.json();
      if (result.success && result.client) {
        setClients((prev) =>
          prev.map((c) => (c.id === id ? result.client : c)),
        );
      }
    } catch (err) {
      console.error("Failed to update client node in D1.", err);
    }
  };

  const deleteClient = async (id) => {
    try {
      const response = await fetch(`/api/clients?id=${id}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (result.success) {
        setClients((prev) => prev.filter((c) => c.id !== id));
      }
    } catch (err) {
      console.error("Failed to purge client node from D1.", err);
    }
  };

  // ─── Jobs ───
  const addJob = async (newJob) => {
    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newJob),
      });
      const result = await response.json();
      if (result.success && result.job) {
        setJobs((prev) => [result.job, ...prev]);
      }
    } catch (err) {
      console.error("Failed to schedule job in D1.", err);
    }
  };

  const updateJobStatus = async (id, status) => {
    try {
      const response = await fetch("/api/jobs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const result = await response.json();
      if (result.success && result.job) {
        if (result.transactionLogged) await syncDatabase();
        else setJobs((prev) => prev.map((j) => (j.id === id ? result.job : j)));
      }
    } catch (err) {
      console.error("Failed to update job status in D1.", err);
    }
  };

  const updateJob = async (id, updatedFields) => {
    try {
      const response = await fetch("/api/jobs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updatedFields }),
      });
      const result = await response.json();
      if (result.success && result.job) {
        setJobs((prev) => prev.map((j) => (j.id === id ? result.job : j)));
      }
    } catch (err) {
      console.error("Failed to update job in D1.", err);
    }
  };

  const deleteJob = async (id) => {
    try {
      const response = await fetch(`/api/jobs?id=${id}`, { method: "DELETE" });
      const result = await response.json();
      if (result.success) {
        setJobs((prev) => prev.filter((j) => j.id !== id));
      }
    } catch (err) {
      console.error("Failed to delete job from D1.", err);
    }
  };

  // ─── Transactions ───
  const addTransaction = async (newTrans) => {
    try {
      const response = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTrans),
      });
      const result = await response.json();
      if (result.success && result.transaction) {
        setTransactions((prev) => [result.transaction, ...prev]);
      }
    } catch (err) {
      console.error("Failed to log transaction in D1.", err);
    }
  };

  const updateTransaction = async (id, updatedFields) => {
    try {
      const response = await fetch("/api/transactions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updatedFields }),
      });
      const result = await response.json();
      if (result.success && result.transaction) {
        setTransactions((prev) =>
          prev.map((t) => (t.id === id ? result.transaction : t)),
        );
      }
    } catch (err) {
      console.error("Failed to update transaction in D1.", err);
    }
  };

  // ─── Notes ───
  const addNote = async (newNote) => {
    try {
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newNote),
      });
      const result = await response.json();
      if (result.success && result.note) {
        setNotes((prev) => [result.note, ...prev]);
      }
    } catch (err) {
      console.error("Failed to publish bulletin note in D1.", err);
    }
  };

  const deleteNote = async (id) => {
    try {
      const response = await fetch(`/api/notes?id=${id}`, { method: "DELETE" });
      const result = await response.json();
      if (result.success) {
        setNotes((prev) => prev.filter((n) => n.id !== id));
      }
    } catch (err) {
      console.error("Failed to purge bulletin note from D1.", err);
    }
  };

  // ─── Service Requests ───
  const addServiceRequest = async (newReq) => {
    try {
      const response = await fetch("/api/service-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newReq),
      });
      const result = await response.json();
      if (result.success && result.request) {
        setServiceRequests((prev) => [result.request, ...prev]);
      }
    } catch (err) {
      console.error("Failed to submit service request in D1.", err);
    }
  };

  const updateServiceRequestStatus = async (id, status) => {
    try {
      const response = await fetch("/api/service-requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const result = await response.json();
      if (result.success && result.request) {
        setServiceRequests((prev) =>
          prev.map((r) => (r.id === id ? result.request : r)),
        );
      }
    } catch (err) {
      console.error("Failed to update service request status in D1.", err);
    }
  };

  const deleteServiceRequest = async (id) => {
    try {
      const response = await fetch(`/api/service-requests?id=${id}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (result.success) {
        setServiceRequests((prev) => prev.filter((r) => r.id !== id));
      }
    } catch (err) {
      console.error("Failed to delete service request from D1.", err);
    }
  };

  // ─── Landing Config ───
  const updateLandingConfig = async (updatedFields) => {
    try {
      const response = await fetch("/api/landing-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFields),
      });
      const result = await response.json();
      if (result.success && result.landingConfig) {
        setLandingConfig(result.landingConfig);
      }
    } catch (err) {
      console.error("Failed to publish landing config in D1.", err);
    }
  };

  // ─── Users ───
  const addUser = async (name, email, password, role) => {
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const result = await response.json();
      if (result.success && result.user) {
        setUsers((prev) => [...prev, result.user]);
      } else {
        throw new Error(result.error || "Failed to add team member.");
      }
    } catch (err) {
      console.error("Failed to add user dynamic node in D1.", err);
      throw err;
    }
  };

  const updateUser = async (id, updatedFields) => {
    try {
      const response = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updatedFields }),
      });
      const result = await response.json();
      if (result.success && result.user) {
        setUsers((prev) => prev.map((u) => (u.id === id ? result.user : u)));
        if (currentUser && currentUser.id === id) {
          setCurrentUser(result.user);
        }
      } else {
        throw new Error(result.error || "Failed to update team member.");
      }
    } catch (err) {
      console.error("Failed to update user dynamic node in D1.", err);
      throw err;
    }
  };

  const deleteUser = async (id) => {
    try {
      const response = await fetch(`/api/users?id=${id}`, { method: "DELETE" });
      const result = await response.json();
      if (result.success) {
        setUsers((prev) => prev.filter((u) => u.id !== id));
      } else {
        throw new Error(result.error || "Failed to delete team member.");
      }
    } catch (err) {
      console.error("Failed to delete user dynamic node in D1.", err);
      throw err;
    }
  };

  // ─── Roles ───
  const addRole = async (name, permissions) => {
    try {
      const response = await fetch("/api/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, permissions }),
      });
      const result = await response.json();
      if (result.success && result.role) {
        setRoles((prev) => [...prev, result.role]);
      } else {
        throw new Error(result.error || "Failed to create custom role.");
      }
    } catch (err) {
      console.error("Failed to append custom role in D1.", err);
      throw err;
    }
  };

  const deleteRole = async (id) => {
    try {
      const response = await fetch(`/api/roles?id=${id}`, { method: "DELETE" });
      const result = await response.json();
      if (result.success) {
        setRoles((prev) => prev.filter((r) => r.id !== id));
      } else {
        throw new Error(result.error || "Failed to delete role.");
      }
    } catch (err) {
      console.error("Failed to purge role from D1.", err);
      throw err;
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        isLoadingAuth,
        login,
        logout,
        clients,
        addClient,
        updateClient,
        deleteClient,
        jobs,
        addJob,
        updateJobStatus,
        updateJob,
        deleteJob,
        transactions,
        addTransaction,
        updateTransaction,
        notes,
        addNote,
        deleteNote,
        serviceRequests,
        addServiceRequest,
        updateServiceRequestStatus,
        deleteServiceRequest,
        landingConfig,
        updateLandingConfig,
        users,
        addUser,
        updateUser,
        deleteUser,
        roles,
        addRole,
        deleteRole,
        changePassword,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
