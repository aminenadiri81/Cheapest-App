import React, { createContext, useContext } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@chakra-ui/react";
import { authService } from "../../services/AuthServices";
import type {
  AuthTokens,
  LoginCredentials,
  RegisterCredentials,
  User,
  ChangePasswordData,
} from "../types/AuthType";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => void;
  changePassword: (credentials: ChangePasswordData) => void;
  forgotPassword: (email: string) => void;
  isLoggingIn: boolean; // add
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
    staleTime: 5 * 60 * 1000,
  });

  const loginMutation = useMutation<AuthTokens, Error, LoginCredentials>({
    mutationFn: authService.login,
    onSuccess: (tokens) => {
      localStorage.setItem("access_token", tokens.access);
      localStorage.setItem("refresh_token", tokens.refresh);
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      toast({ title: "Login successful", status: "success", duration: 3000 });
    },
    onError: () => {
      toast({ title: "Login failed", status: "error", duration: 5000 });
    },
  });

  const registerMutation = useMutation<void, Error, RegisterCredentials>({
    mutationFn: authService.register,
    onSuccess: () => {
      toast({
        title: "Registration successful",
        description: "You can now sign in.",
        status: "success",
        duration: 5000,
      });
    },
    onError: () => {
      toast({ title: "Registration failed", status: "error", duration: 5000 });
    },
  });

  const changePasswordMutation = useMutation<void, Error, ChangePasswordData>({
    mutationFn: (credentials: ChangePasswordData) =>
      authService.changePassword(credentials),
    onSuccess: () => {
      toast({ title: "Password updated", status: "success", duration: 4000 });
    },
    onError: () => {
      toast({
        title: "Password update failed",
        status: "error",
        duration: 5000,
      });
    },
  });

  const forgotPasswordMutation = useMutation<void, Error, string>({
    mutationFn: authService.forgotPassword,
    onSuccess: () => {
      toast({
        title: "Reset email sent",
        status: "success",
        duration: 4000,
      });
    },
    onError: () => {
      toast({
        title: "Failed to send reset email",
        status: "error",
        duration: 5000,
      });
    },
  });

  const logout = (): void => {
    authService.logout();
    queryClient.cancelQueries({ queryKey: ["currentUser"] });
    queryClient.setQueryData<User | null>(["currentUser"], null);
    queryClient.removeQueries({ queryKey: ["currentUser"] });
    toast({ title: "Logged out", status: "info", duration: 3000 });
  };

  const value: AuthContextType = {
    user: user || null,
    isAuthenticated: !!user && !!localStorage.getItem("access_token"),
    login: async (credentials) => {
      await loginMutation.mutateAsync(credentials);
    },
    register: async (credentials) => {
      await registerMutation.mutateAsync(credentials);
    },
    changePassword: changePasswordMutation.mutate,
    forgotPassword: forgotPasswordMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
