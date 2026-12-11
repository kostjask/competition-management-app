import type { z } from "zod";
import { DancerPhotoQuerySchema } from "@dance/schemas";
import { ApiError, parseApiError } from "./error";
export { ApiError } from "./error";
export type { AuthResponse, UserProfile, ErrorResponse } from "@dance/schemas";

/**
 * API Client for Dance Competition App
 * Handles HTTP requests with automatic JWT token injection and error handling
 */

const API_BASE_URL = import.meta.env?.VITE_API_URL || "/api/v1";

// Only nonsecret notifications leave this module. Credentials remain HttpOnly.
export const sessionEvents = new EventTarget();
export function clearLegacyToken(): void {
  try { localStorage.removeItem("auth_token"); } catch { /* No credential fallback. */ }
}

export function privateImageUrl(endpoint: string, baseUrl = API_BASE_URL, origin = typeof window === "undefined" ? "http://localhost:4000" : window.location.origin): string {
  try {
    const base = new URL(baseUrl, origin);
    const target = new URL(endpoint, base);
    if (!["http:", "https:"].includes(base.protocol) || target.origin !== base.origin || target.username || target.password || target.hash ||
      !/^\/uploads\/(events|users|studios|dancers)\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.webp$/.test(target.pathname)) throw new Error("Invalid image target");
    if (target.pathname.startsWith("/uploads/dancers/")) {
      if (target.searchParams.size !== 1) throw new Error("Invalid dancer photo scope");
      DancerPhotoQuerySchema.parse({ eventId: target.searchParams.get("eventId") });
    } else if (target.search) {
      throw new Error("Invalid image target");
    }
    return target.href;
  } catch { throw new ApiError(502, "Invalid image URL", undefined, "INVALID_RESPONSE", "invalidResponse"); }
}

/**
 * Make an authenticated API request
 */
async function request(
  endpoint: string,
  options: RequestInit = {},
  image = false,
  contentImage = false,
): Promise<unknown> {
  let url = `${API_BASE_URL}${endpoint}`;
  if (image && !contentImage) url = privateImageUrl(endpoint);


  // Prepare headers
  const headers: Record<string, string> = {
    ...(image || options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
  };

  if (!["GET", "HEAD"].includes(options.method ?? "GET")) headers["X-CSRF-Protection"] = "1";
  if (["/auth/login", "/auth/verify-email", "/invitations/accept"].includes(endpoint)) headers["X-Session-Transport"] = "cookie";

  // Merge with provided headers
  if (options.headers) {
    Object.assign(headers, options.headers);
  }

  try {
    const response = await fetch(url, {
      ...options,
      credentials: "include",
      headers,
    });

    // Handle authentication errors
    if (response.status === 401) {
      if (endpoint !== "/auth/login") sessionEvents.dispatchEvent(new Event("expired"));
      throw new ApiError(401, "Unauthorized", undefined, "UNAUTHORIZED", "authenticationRequired");
    }

    // Handle non-OK responses
    if (!response.ok) {
      const data: unknown = await response.json().catch(() => null);
      throw parseApiError(response.status, data);
    }

    if (image) {
      if (response.headers.get("Content-Type") !== "image/webp") throw new ApiError(502, "Invalid image response", undefined, "INVALID_RESPONSE", "invalidResponse");
      return await response.blob();
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return undefined;
    }

    // Parse JSON response
    try {
      return await response.json();
    } catch {
      // A successful HTTP status still requires valid JSON.
      throw new ApiError(502, "Invalid response", undefined, "INVALID_RESPONSE", "invalidResponse");
    }
  } catch (error) {
    // Re-throw ApiError instances
    if (error instanceof ApiError) {
      throw error;
    }

    // Handle network errors
    if (error instanceof TypeError) {
      throw new ApiError(0, "Network error", undefined, "NETWORK", "network");
    }

    // Handle unknown errors
    throw new ApiError(
      500,
      "Request failed"
    );
  }
}

/**
 * HTTP transport returns unknown; feature helpers decode shared contracts
 */
export function decode<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) throw new ApiError(502, "Invalid response", undefined, "INVALID_RESPONSE", "invalidResponse");
  return result.data;
}
function deleteRequest(endpoint: string): Promise<void>;
function deleteRequest<TBody>(endpoint: string, body: TBody): Promise<unknown>;
async function deleteRequest<TBody>(endpoint: string, body?: TBody): Promise<unknown> {
  const result = await request(endpoint, { method: "DELETE", ...(body !== undefined && { body: JSON.stringify(body) }) });
  return body === undefined ? undefined : result;
}
export const apiClient = {
  privateMusicUrl: (endpoint: string): string => {
    if (!/^\/events\/[^/]+\/studios\/[^/]+\/music\/[0-9a-f-]{36}\/versions\/[0-9a-f-]{36}\/bytes$/.test(endpoint)) throw new ApiError(502, "Invalid music target");
    return `${API_BASE_URL}${endpoint}`;
  },
  uploadProgress: (endpoint: string, body: FormData, headers: Record<string, string>, signal: AbortSignal, progress: (value: number) => void): Promise<unknown> => new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest(); xhr.open("POST", `${API_BASE_URL}${endpoint}`); xhr.withCredentials = true; xhr.timeout = 120000;
    xhr.setRequestHeader("X-CSRF-Protection", "1"); Object.entries(headers).forEach(([key, value]) => xhr.setRequestHeader(key, value));
    const abort = () => xhr.abort(); signal.addEventListener("abort", abort, { once: true });
    const finish = () => signal.removeEventListener("abort", abort);
    xhr.upload.onprogress = event => { if (event.lengthComputable) progress(Math.min(100, Math.round(event.loaded / event.total * 100))); };
    xhr.onload = () => { finish(); let data: unknown; try { data = JSON.parse(xhr.responseText); } catch { reject(new ApiError(502, "Invalid response", undefined, "INVALID_RESPONSE", "invalidResponse")); return; }
      if (xhr.status === 401) sessionEvents.dispatchEvent(new Event("expired"));
      if (xhr.status >= 200 && xhr.status < 300) resolve(data); else reject(parseApiError(xhr.status, data)); };
    xhr.onerror = xhr.ontimeout = xhr.onabort = () => { finish(); reject(new ApiError(0, "Upload response uncertain", undefined, "NETWORK", "network")); };
    if (signal.aborted) { finish(); reject(new ApiError(0, "Upload cancelled", undefined, "NETWORK", "network")); return; } xhr.send(body);
  }),
  contentImage: async (endpoint: string): Promise<Blob> => {
    if (!/^\/content\/documents\/[0-9a-f-]{36}\/assets\/[0-9a-f-]{36}$/.test(endpoint)) throw new ApiError(502, "Invalid image target");
    const result = await request(endpoint, { redirect: "error", cache: "no-store" }, true, true);
    if (!(result instanceof Blob)) throw new ApiError(502, "Invalid image response"); return result;
  },
  image: async (url: string): Promise<Blob> => {
    const result = await request(url, { redirect: "error", cache: "no-store" }, true);
    if (!(result instanceof Blob)) throw new ApiError(502, "Invalid image response", undefined, "INVALID_RESPONSE", "invalidResponse");
    return result;
  },
  get: (endpoint: string, options?: Omit<RequestInit, "method" | "body">): Promise<unknown> => request(endpoint, { ...options, method: "GET" }),
  post: <TBody = unknown>(endpoint: string, body?: TBody, options?: Pick<RequestInit, "signal">): Promise<unknown> => request(endpoint, { ...options, method: "POST", ...(body !== undefined && { body: JSON.stringify(body) }) }),
  put: <TBody = unknown>(endpoint: string, body: TBody): Promise<unknown> => request(endpoint, { method: "PUT", body: JSON.stringify(body) }),
  patch: <TBody = unknown>(endpoint: string, body?: TBody): Promise<unknown> => request(endpoint, { method: "PATCH", ...(body !== undefined && { body: JSON.stringify(body) }) }),
  upload: (endpoint: string, body: FormData, headers?: Record<string, string>): Promise<unknown> => request(endpoint, { method: "POST", body, ...(headers && { headers }) }),
  delete: deleteRequest,
};
