import React, { createContext, useContext } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@chakra-ui/react";
import { authService } from "../../services/AuthServices";
import type {
  LoginCredentials,
  RegisterCredentials,
  AuthTokens,
  User,
} from "../types/AuthType";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["currentUser"],
    queryFn: authService.getCurrentUser,
    enabled: !!localStorage.getItem("access_token"),
    retry: false,
  });

  const loginMutation = useMutation<AuthTokens, Error, LoginCredentials>({
    mutationFn: authService.login,
    onSuccess: async (tokens) => {
      localStorage.setItem("access_token", tokens.access);
      localStorage.setItem("refresh_token", tokens.refresh);
      // Wait for user data to be fetched
      await queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      await queryClient.refetchQueries({ queryKey: ["currentUser"] });
      toast({ title: "Login successful", status: "success" });
    },
    onError: () => {
      toast({ title: "Login failed", status: "error" });
    },
  });

  const registerMutation = useMutation<User, Error, RegisterCredentials>({
    mutationFn: authService.register,
    onSuccess: () => {
      toast({ title: "Registration successful", status: "success" });
    },
    onError: () => {
      toast({ title: "Registration failed", status: "error" });
    },
  });

  const logout = () => {
    authService.logout();
    queryClient.setQueryData(["currentUser"], null);
    toast({ title: "Logged out", status: "info" });
  };

  const value: AuthContextType = {
    user: user || null,
    isAuthenticated: !!user && !!localStorage.getItem("access_token"),
    login: async (credentials) => {
      await loginMutation.mutateAsync(credentials);
    },
    register: registerMutation.mutate,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
