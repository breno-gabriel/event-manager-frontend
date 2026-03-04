import type { LoginResponse, SignupPayload } from "@/interfaces";

const BASE_URL = "http://localhost:3000";

export async function loginRequest(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const response = await fetch(`${BASE_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.message || "Falha ao realizar login";
    throw new Error(message);
  }

  return data;
}

export async function signupRequest(payload: SignupPayload): Promise<void> {
  const response = await fetch(`${BASE_URL}/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.message || "Falha ao criar conta.";
    throw new Error(message);
  }
}
