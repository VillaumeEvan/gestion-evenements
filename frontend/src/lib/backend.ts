const DEFAULT_BACKEND_URL = "http://localhost:8081";

function normalizePath(path: string): string {
  if (!path) return "";
  return path.startsWith("/") ? path : `/${path}`;
}

export function buildBackendUrl(path: string): string {
  const normalizedPath = normalizePath(path);

  if (globalThis.window !== undefined) {
    return normalizedPath;
  }

  const base = process.env.BACKEND_URL ?? DEFAULT_BACKEND_URL;
  return `${base}${normalizedPath}`;
}

export async function fetchBackendJson<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(buildBackendUrl(path), {
    ...init,
    credentials: init?.credentials ?? "include",
  });

  const text = await response.text();
  const payload = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message =
      payload && typeof payload.message === "string"
        ? payload.message
        : `HTTP ${response.status}`;
    throw new Error(message);
  }

  return payload as T;
}
