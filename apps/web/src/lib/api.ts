// Small fetch wrapper for the FastAPI server. Types: run `npm run api:types` (with the API running)
// to regenerate src/lib/api-types.ts from the server's OpenAPI contract.
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) throw new ApiError(res.status, await res.text());
  if (res.status === 204) return undefined as T; // e.g. logout: no body to parse
  return res.json() as Promise<T>;
}
