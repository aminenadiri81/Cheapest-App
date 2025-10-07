import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  VStack,
  FormControl,
  FormLabel,
  Input,
  Button,
  Text,
} from "@chakra-ui/react";
import { useMemo, useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "./context/AuthContext";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab: "signin" | "signup";
}

type LoginFormValues = { email: string; password: string };
type RegisterFormValues = { email: string; password: string };

const tabIndexMap: Record<AuthModalProps["defaultTab"], number> = {
  signin: 0,
  signup: 1,
};

export default function AuthModal({
  isOpen,
  onClose,
  defaultTab,
}: AuthModalProps) {
  const { login, register, isAuthenticated } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loginForm = useForm<LoginFormValues>();
  const registerForm = useForm<RegisterFormValues>();

  const selectedIndex = useMemo(() => tabIndexMap[defaultTab], [defaultTab]);

  // Auto-close when authenticated
  useEffect(() => {
    if (isAuthenticated && isOpen) {
      onClose();
    }
  }, [isAuthenticated]);

  const handleClose = () => {
    onClose();
    loginForm.reset();
    registerForm.reset();
    setIsSubmitting(false);
  };

  const handleLogin = async (values: LoginFormValues) => {
    setIsSubmitting(true);
    try {
      await login(values);
    } catch (error) {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (values: RegisterFormValues) => {
    setIsSubmitting(true);
    try {
      await register(values);
      registerForm.reset();
    } catch (error) {
      // Error handled by context
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="md"
      isCentered
      closeOnOverlayClick={!isSubmitting}
      closeOnEsc={!isSubmitting}
    >
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Authentication</ModalHeader>
        <ModalCloseButton />
        <ModalBody pb={6}>
          <Tabs index={selectedIndex} isFitted variant="soft-rounded">
            <TabList mb={4}>
              <Tab>Sign In</Tab>
              <Tab>Sign Up</Tab>
            </TabList>
            <TabPanels>
              <TabPanel>
                <form onSubmit={loginForm.handleSubmit(handleLogin)}>
                  <VStack spacing={4} align="stretch">
                    <FormControl>
                      <FormLabel>Email</FormLabel>
                      <Input
                        type="email"
                        {...loginForm.register("email", {
                          required: "Email is required",
                        })}
                        disabled={isSubmitting}
                      />
                      {loginForm.formState.errors.email && (
                        <Text fontSize="sm" color="red.500">
                          {loginForm.formState.errors.email.message}
                        </Text>
                      )}
                    </FormControl>
                    <FormControl>
                      <FormLabel>Password</FormLabel>
                      <Input
                        type="password"
                        {...loginForm.register("password", {
                          required: "Password is required",
                        })}
                        disabled={isSubmitting}
                      />
                      {loginForm.formState.errors.password && (
                        <Text fontSize="sm" color="red.500">
                          {loginForm.formState.errors.password.message}
                        </Text>
                      )}
                    </FormControl>
                    <Button
                      type="submit"
                      colorScheme="blue"
                      width="full"
                      isLoading={isSubmitting}
                      loadingText="Signing in..."
                    >
                      Sign In
                    </Button>
                  </VStack>
                </form>
              </TabPanel>

              <TabPanel>
                <form onSubmit={registerForm.handleSubmit(handleRegister)}>
                  <VStack spacing={4} align="stretch">
                    <FormControl>
                      <FormLabel>Email</FormLabel>
                      <Input
                        type="email"
                        {...registerForm.register("email", {
                          required: "Email is required",
                        })}
                        disabled={isSubmitting}
                      />
                      {registerForm.formState.errors.email && (
                        <Text fontSize="sm" color="red.500">
                          {registerForm.formState.errors.email.message}
                        </Text>
                      )}
                    </FormControl>
                    <FormControl>
                      <FormLabel>Password</FormLabel>
                      <Input
                        type="password"
                        {...registerForm.register("password", {
                          required: "Password is required",
                        })}
                      />
                      {registerForm.formState.errors.password && (
                        <Text fontSize="sm" color="red.500">
                          {registerForm.formState.errors.password.message}
                        </Text>
                      )}
                    </FormControl>
                    <Button
                      type="submit"
                      colorScheme="blue"
                      width="full"
                      isLoading={isSubmitting}
                      loadingText="Creating account..."
                    >
                      Sign Up
                    </Button>
                  </VStack>
                </form>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
