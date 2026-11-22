/**
 * Centralized API Client for panah REST Endpoints
 * Automatically handles base path routing (/panah/api vs /api)
 */

import { getSession, setSession } from "../utils/auth.ts";

const getApiBase = (): string => {
  if (
    typeof window !== "undefined" &&
    window.location &&
    window.location.host
  ) {
    const origin = window.location.origin || "";
    if (
      window.location.pathname &&
      window.location.pathname.startsWith("/panah/")
    ) {
      return `${origin}/panah/api`;
    }
    return `${origin}/api`;
  }
  return "http://localhost:3000/api";
};

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  [key: string]: any;
}

let activeLoginPromise: Promise<string | null> | null = null;

async function getOrFetchToken(
  base: string,
  session: any,
): Promise<string | null> {
  if (session.token) return session.token;
  if (activeLoginPromise) return activeLoginPromise;

  activeLoginPromise = (async () => {
    try {
      const loginRes = await fetch(`${base}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: session.phone,
          role: session.role,
          doctorId:
            session.role === "doctor"
              ? session.doctorId || "doc-001"
              : undefined,
        }),
      });
      const loginData = await loginRes.json();
      if (loginData.success && loginData.token) {
        session.token = loginData.token;
        try {
          const payload = JSON.stringify(session);
          localStorage.setItem("panah_auth_user", payload);
          document.cookie = `auth_user=${encodeURIComponent(payload)}; path=/; max-age=604800; SameSite=Lax`;
        } catch {}
        return loginData.token;
      }
    } catch {}
    return null;
  })().finally(() => {
    activeLoginPromise = null;
  });

  return activeLoginPromise;
}

// In-Flight Deduplication Map for concurrent identical requests
const inFlightRequests = new Map<string, Promise<ApiResponse<any>>>();

// Circuit breaker call history tracking (timestamps) per endpoint
const callHistory = new Map<string, number[]>();
const lastSuccessfulResponse = new Map<string, ApiResponse<any>>();

const CIRCUIT_BREAKER_WINDOW_MS = 2000;
const CIRCUIT_BREAKER_THRESHOLD = 5;

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  // If in node environment without real window.location, skip remote fetch
  if (
    typeof window !== "undefined" &&
    (!window.location || !window.location.host)
  ) {
    return { success: false, error: "Not in browser environment" };
  }
  const base = getApiBase();
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${base}${cleanEndpoint}`;
  const method = (options.method || "GET").toUpperCase();
  const bodyKey = options.body ? String(options.body) : "";
  const requestKey = `${method}:${url}:${bodyKey}`;

  // Circuit Breaker & Rate Guard for rapid repeating GET requests
  if (method === "GET") {
    const now = Date.now();
    const timestamps = (callHistory.get(requestKey) || []).filter(
      (ts) => now - ts < CIRCUIT_BREAKER_WINDOW_MS,
    );
    timestamps.push(now);
    callHistory.set(requestKey, timestamps);

    if (timestamps.length > CIRCUIT_BREAKER_THRESHOLD) {
      console.warn(
        `[CIRCUIT BREAKER] Rapid request loop detected for ${cleanEndpoint} (${timestamps.length} calls in ${CIRCUIT_BREAKER_WINDOW_MS}ms). Coalescing to protect browser thread.`,
      );
      if (typeof console.trace === "function") {
        console.trace();
      }
      // Return cached response if available
      const cached = lastSuccessfulResponse.get(requestKey);
      if (cached) {
        return Promise.resolve({ ...cached } as ApiResponse<T>);
      }
    }

    // In-Flight Deduplication: if an identical GET request is currently in-flight, reuse its promise
    if (inFlightRequests.has(requestKey)) {
      return inFlightRequests.get(requestKey)! as Promise<ApiResponse<T>>;
    }
  }

  const executePromise = (async (): Promise<ApiResponse<T>> => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (typeof window !== "undefined") {
      try {
        const session = getSession();
        if (session && session.isLoggedIn) {
          let token = session.token;
          if (!token && !cleanEndpoint.startsWith("/auth/")) {
            token = (await getOrFetchToken(base, session)) || undefined;
          }

          if (token) {
            headers["Authorization"] = `Bearer ${token}`;
            headers["x-auth-token"] = token;
          }
        }
      } catch {}
    }

    try {
      const res = await fetch(url, {
        ...options,
        headers,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        return {
          success: false,
          error: data.error || `خطای سرور (${res.status})`,
          ...data,
        };
      }

      const result: ApiResponse<T> = {
        success: true,
        ...data,
      };

      if (method === "GET") {
        lastSuccessfulResponse.set(requestKey, result);
      }

      return result;
    } catch (err: any) {
      console.error(`API Request failed for ${url}:`, err);
      return {
        success: false,
        error: "امکان برقراری ارتباط با سرور دیتابیس وجود ندارد.",
      };
    }
  })().finally(() => {
    if (method === "GET") {
      inFlightRequests.delete(requestKey);
    }
  });

  if (method === "GET") {
    inFlightRequests.set(requestKey, executePromise);
  }

  return executePromise;
}

export const api = {
  get: <T = any>(endpoint: string, query?: Record<string, any>) => {
    let url = endpoint;
    if (query) {
      const params = new URLSearchParams();
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null && v !== "") {
          params.append(k, String(v));
        }
      }
      const qs = params.toString();
      if (qs) url += `?${qs}`;
    }
    return apiRequest<T>(url, { method: "GET" });
  },

  post: <T = any>(endpoint: string, body?: any) =>
    apiRequest<T>(endpoint, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    }),

  patch: <T = any>(endpoint: string, body?: any) =>
    apiRequest<T>(endpoint, {
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    }),

  put: <T = any>(endpoint: string, body?: any) =>
    apiRequest<T>(endpoint, {
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    }),

  delete: <T = any>(endpoint: string, query?: Record<string, any>) => {
    let url = endpoint;
    if (query) {
      const params = new URLSearchParams();
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null) params.append(k, String(v));
      }
      const qs = params.toString();
      if (qs) url += `?${qs}`;
    }
    return apiRequest<T>(url, { method: "DELETE" });
  },
};
