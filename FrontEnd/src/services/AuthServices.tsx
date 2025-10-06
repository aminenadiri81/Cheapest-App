import apiClient from "./api-client";
import type {
  LoginCredentials,
  RegisterCredentials,
  AuthTokens,
  User,
  ChangePasswordData,
} from "../components/types/AuthType";

class AuthService {
  async login(credentials: LoginCredentials): Promise<AuthTokens> {
    const response = await apiClient.post("/auth/jwt/create/", {
      email: credentials.email,
      password: credentials.password,
    });
    return response.data;
  }

  async register(credentials: RegisterCredentials): Promise<void> {
    await apiClient.post("/auth/users/", {
      email: credentials.email,
      password: credentials.password,
    });
  }

  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get("/auth/users/me/");
    return response.data;
  }

  async changePassword(data: ChangePasswordData): Promise<void> {
    await apiClient.post("/auth/users/set_password/", {
      current_password: data.currentPassword,
      new_password: data.newPassword,
    });
  }

  async forgotPassword(email: string): Promise<void> {
    await apiClient.post("/auth/users/reset_password/", { email });
  }

  logout(): void {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
  }
}

export const authService = new AuthService();
