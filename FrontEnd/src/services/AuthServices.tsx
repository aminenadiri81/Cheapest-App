// This file shows the pattern you should follow in your api-client.ts
// Copy the interceptor logic to your existing api-client file

import apiClient from "./api-client";
import type {
  LoginCredentials,
  RegisterCredentials,
  AuthTokens,
  User,
} from "../components/types/AuthType";

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthTokens> {
    const { data } = await apiClient.post("/auth/jwt/create/", credentials);
    return data;
  },

  async register(credentials: RegisterCredentials): Promise<User> {
    const { data } = await apiClient.post("/auth/users/", credentials);
    return data;
  },

  async getCurrentUser(): Promise<User> {
    const { data } = await apiClient.get("/auth/users/me/");
    return data;
  },

  logout(): void {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
  },
};
