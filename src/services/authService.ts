import { api } from "@/lib/api";
import type { LoginResponse, SignupPayload } from "@/interfaces";
import { AxiosError } from "axios";

export async function loginRequest(
  email: string,
  password: string,
): Promise<LoginResponse> {
  try {
    const response = await api.post<LoginResponse>("/login", {
      email,
      password,
    });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError && error.response?.status === 401) {
      throw new Error("Usuário ou senha inválidos");
    }
    throw new Error("Não foi possível conectar ao servidor. Tente novamente.");
  }
}

export async function signupRequest(payload: SignupPayload): Promise<void> {
  await api.post("/signup", payload);
}
