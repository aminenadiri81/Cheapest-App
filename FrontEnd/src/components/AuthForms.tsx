import { useForm } from "react-hook-form";
import { useAuth } from "./context/AuthContext";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Text,
} from "@chakra-ui/react";
import { useState } from "react";

interface SimpleAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface LoginFormData {
  email: string;
  password: string;
}

interface ForgotPasswordFormData {
  email: string;
}

export default function SimpleAuthModal({
  isOpen,
  onClose,
}: SimpleAuthModalProps) {
  const { login, forgotPassword, logout, user, isAuthenticated, isLoggingIn } =
    useAuth();
  const [showForgot, setShowForgot] = useState(false);

  const loginForm = useForm<LoginFormData>();
  const forgotForm = useForm<ForgotPasswordFormData>();

  const handleLogin = (data: LoginFormData) => {
    login(data);
  };

  const handleForgotPassword = (data: ForgotPasswordFormData) => {
    forgotPassword(data.email);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>{showForgot ? "Forgot Password" : "Sign In"}</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          {showForgot ? (
            <form onSubmit={forgotForm.handleSubmit(handleForgotPassword)}>
              <VStack spacing={4}>
                <FormControl>
                  <FormLabel>Email</FormLabel>
                  <Input
                    type="email"
                    {...forgotForm.register("email", {
                      required: "Email is required",
                    })}
                  />
                </FormControl>
                <Button type="submit" colorScheme="blue" width="full">
                  Send Reset Email
                </Button>
                <Button variant="ghost" onClick={() => setShowForgot(false)}>
                  Back to Login
                </Button>
              </VStack>
            </form>
          ) : (
            <form onSubmit={loginForm.handleSubmit(handleLogin)}>
              <VStack spacing={4}>
                <FormControl>
                  <FormLabel>Email</FormLabel>
                  <Input
                    type="email"
                    {...loginForm.register("email", {
                      required: "Email is required",
                    })}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel>Password</FormLabel>
                  <Input
                    type="password"
                    {...loginForm.register("password", {
                      required: "Password is required",
                    })}
                  />
                </FormControl>
                <Button
                  type="submit"
                  colorScheme="blue"
                  width="full"
                  isLoading={isLoggingIn}
                  loadingText="Signing In..."
                >
                  Sign In
                </Button>
                <Button variant="link" onClick={() => setShowForgot(true)}>
                  Forgot Password?
                </Button>
              </VStack>
            </form>
          )}
          {isAuthenticated && (
            <VStack mt={4}>
              <Text>Welcome, {user?.email}</Text>
              <Button colorScheme="red" onClick={logout}>
                Log Out
              </Button>
            </VStack>
          )}
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
