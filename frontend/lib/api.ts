// Server-side only: the browser never calls the API directly.
const API_URL = process.env.API_URL ?? "http://localhost:5214";

export type Hospital = { id: string; name: string };

export type Patient = {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
};

export const isId = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`);
  if (!response.ok) throw new Error(`API request failed: ${response.status}`);
  return response.json();
}

export const getHospitals = () => get<Hospital[]>("/hospitals");

export const getPatients = (hospitalId: string) =>
  get<Patient[]>(`/hospitals/${hospitalId}/patients`);

export async function post<T>(
  path: string,
  body: unknown,
): Promise<{ data: T } | { error: string }> {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (response.ok) return { data: await response.json() };

    const problem = await response.json().catch(() => null);
    const messages = Object.values<string[]>(problem?.errors ?? {}).flat();
    return { error: messages.join(" ") || "The request could not be saved." };
  } catch {
    return { error: "Cannot reach the API. Check that the backend is running." };
  }
}
