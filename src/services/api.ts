// Client-side API Service to query the Full-Stack Express Server

export const API_BASE = ""; // Relative paths will target the same Express server on port 3000

export async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const token = localStorage.getItem("reckoniq_token");
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { "Authorization": `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Server request failed" }));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
}

export const api = {
  // Authentication
  login: async (credentials: { email: string; password?: string }) => {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Invalid credentials");
    }
    const data = await res.json();
    localStorage.setItem("reckoniq_token", data.token);
    localStorage.setItem("reckoniq_user", JSON.stringify(data.user));
    return data;
  },

  logout: () => {
    localStorage.removeItem("reckoniq_token");
    localStorage.removeItem("reckoniq_user");
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem("reckoniq_user");
    return userStr ? JSON.parse(userStr) : null;
  },

  // Marketplace Agreements
  getAgreements: () => fetchWithAuth(`${API_BASE}/api/agreements`),
  
  saveAgreement: (userId: string, userName: string, agreement: any) =>
    fetchWithAuth(`${API_BASE}/api/agreements`, {
      method: "POST",
      body: JSON.stringify({ userId, userName, agreement }),
    }),

  // Uploaded Files
  getFiles: () => fetchWithAuth(`${API_BASE}/api/files`),

  uploadFileMock: async (userId: string, userName: string, fileData: {
    fileName: string;
    fileType: 'Excel' | 'CSV';
    sourceType: 'Client Sales' | 'Marketplace Settlement' | 'Bank Statement';
    rowCount: number;
    previewRows: any[];
  }) => {
    return fetchWithAuth(`${API_BASE}/api/files/upload`, {
      method: "POST",
      body: JSON.stringify({ userId, userName, ...fileData }),
    });
  },

  // Column Mapping
  mapColumns: (fileId: string, columns: string[]) =>
    fetchWithAuth(`${API_BASE}/api/files/map`, {
      method: "POST",
      body: JSON.stringify({ fileId, columns }),
    }),

  confirmMapping: (userId: string, userName: string, fileId: string, mappings: any[]) =>
    fetchWithAuth(`${API_BASE}/api/files/confirm-map`, {
      method: "POST",
      body: JSON.stringify({ userId, userName, fileId, mappings }),
    }),

  // Reconciliation Results
  getResults: (filters: {
    search?: string;
    marketplace?: string;
    status?: string;
    minAmount?: number;
    maxAmount?: number;
  }) => {
    const params = new URLSearchParams();
    if (filters.search) params.append("search", filters.search);
    if (filters.marketplace) params.append("marketplace", filters.marketplace);
    if (filters.status) params.append("status", filters.status);
    if (filters.minAmount) params.append("minAmount", String(filters.minAmount));
    if (filters.maxAmount) params.append("maxAmount", String(filters.maxAmount));

    return fetchWithAuth(`${API_BASE}/api/reconciliation/results?${params.toString()}`);
  },

  // Run engine
  runReconciliation: (userId: string, userName: string) =>
    fetchWithAuth(`${API_BASE}/api/reconciliation/run`, {
      method: "POST",
      body: JSON.stringify({ userId, userName }),
    }),

  // Explain Mismatch
  explainMismatch: (id: string) => fetchWithAuth(`${API_BASE}/api/reconciliation/explain/${id}`),

  // Dashboard Stats
  getDashboardStats: () => fetchWithAuth(`${API_BASE}/api/dashboard`),

  // Audit Logs
  getAuditLogs: () => fetchWithAuth(`${API_BASE}/api/audit-logs`),
};
