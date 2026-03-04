import { api } from "@/lib/api";
import type { LoginResponse, SignupPayload } from "@/interfaces";

export async function loginRequest(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>("/login", { email, password });
  return response.data;
}

export async function signupRequest(payload: SignupPayload): Promise<void> {
  await api.post("/signup", payload);
}
