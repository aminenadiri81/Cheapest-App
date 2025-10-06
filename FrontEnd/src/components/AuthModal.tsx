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
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "./context/AuthContext";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab: "signin" | "signup" | "changepassword";
}

type LoginFormValues = { email: string; password: string };
type RegisterFormValues = { email: string; password: string };
type ChangePasswordFormValues = {
  currentPassword: string;
  newPassword: string;
};

const tabIndexMap: Record<AuthModalProps["defaultTab"], number> = {
  signin: 0,
  signup: 1,
  changepassword: 2,
};

export default function AuthModal({
  isOpen,
  onClose,
  defaultTab,
}: AuthModalProps) {
  const { login, register, changePassword, isAuthenticated } = useAuth();
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  const loginForm = useForm<LoginFormValues>();
  const registerForm = useForm<RegisterFormValues>();
  const changePasswordForm = useForm<ChangePasswordFormValues>();

  const selectedIndex = useMemo(() => tabIndexMap[defaultTab], [defaultTab]);

  useEffect(() => {
    if (isAuthenticated && isOpen && !loginSubmitting) {
      onClose();
      loginForm.reset();
      registerForm.reset();
      changePasswordForm.reset();
    }
  }, [
    isAuthenticated,
    isOpen,
    loginSubmitting,
    onClose,
    loginForm,
    registerForm,
    changePasswordForm,
  ]);

  const handleRegister = async (values: RegisterFormValues) => {
    try {
      await register(values);
      // Close the modal if registration is successful
      onClose();
      registerForm.reset();
    } catch (error) {
      // Handle error (already handled in the AuthContext)
    }
  };

  const handleLogin = async (values: LoginFormValues) => {
    setLoginSubmitting(true);
    try {
      await login(values);
      // Close the modal if login is successful
      onClose();
      loginForm.reset();
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleChangePassword = (values: ChangePasswordFormValues) =>
    changePassword({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
    });

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      isCentered
      closeOnOverlayClick={!loginSubmitting}
      closeOnEsc={!loginSubmitting}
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
              <Tab>Change Password</Tab>
            </TabList>
            <TabPanels>
              <TabPanel>
                <form onSubmit={loginForm.handleSubmit(handleLogin)}>
                  <VStack spacing={4} align="stretch">
                    <FormControl>
                      <FormLabel>Email</FormLabel>
                      <Input
                        {...loginForm.register("email", {
                          required: "Email is required",
                        })}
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
                      isLoading={loginSubmitting}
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
                        {...registerForm.register("email", {
                          required: "Email is required",
                        })}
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
                    <Button type="submit" colorScheme="blue" width="full">
                      Sign Up
                    </Button>
                  </VStack>
                </form>
              </TabPanel>

              <TabPanel>
                <form
                  onSubmit={changePasswordForm.handleSubmit(
                    handleChangePassword
                  )}
                >
                  <VStack spacing={4} align="stretch">
                    <FormControl>
                      <FormLabel>Current Password</FormLabel>
                      <Input
                        type="password"
                        {...changePasswordForm.register("currentPassword", {
                          required: "Current password is required",
                        })}
                      />
                      {changePasswordForm.formState.errors.currentPassword && (
                        <Text fontSize="sm" color="red.500">
                          {
                            changePasswordForm.formState.errors.currentPassword
                              .message
                          }
                        </Text>
                      )}
                    </FormControl>
                    <FormControl>
                      <FormLabel>New Password</FormLabel>
                      <Input
                        type="password"
                        {...changePasswordForm.register("newPassword", {
                          required: "New password is required",
                        })}
                      />
                      {changePasswordForm.formState.errors.newPassword && (
                        <Text fontSize="sm" color="red.500">
                          {
                            changePasswordForm.formState.errors.newPassword
                              .message
                          }
                        </Text>
                      )}
                    </FormControl>
                    <Button type="submit" colorScheme="blue" width="full">
                      Change Password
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
