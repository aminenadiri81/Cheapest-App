import {
  Box,
  Button,
  HStack,
  Image,
  Spacer,
  Text,
  VStack,
  Divider,
  useOutsideClick,
} from "@chakra-ui/react";
import { ChevronDownIcon } from "@chakra-ui/icons";
import { FaKey, FaSignInAlt, FaSignOutAlt, FaUserPlus } from "react-icons/fa";
import { useEffect, useState, useRef, type RefObject } from "react";
import Cheapest from "../assets/Cheapest.webp";
import { ColorModeButton } from "./color-mode";
import { useAuth } from "../context/AuthContext";
import AuthModal from "../AuthModal";

interface NavBarProps {
  onAddProductClick: () => void;
}

const NavBar = ({ onAddProductClick }: NavBarProps) => {
  const { user, isAuthenticated, logout } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<
    "signin" | "signup" | "changepassword"
  >("signin");
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const openModal = (tab: "signin" | "signup" | "changepassword") => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  const getUserDisplayName = () => {
    if (user?.first_name && user?.last_name) {
      return `${user.first_name} ${user.last_name}`;
    }
    return user?.username || user?.email || "User";
  };

  useOutsideClick({
    ref: menuRef as RefObject<HTMLElement>,
    handler: () => {
      if (isUserMenuOpen) setIsUserMenuOpen(false);
    },
  });

  useEffect(() => {
    if (isAuthenticated) {
      setIsAuthModalOpen(false);
    }
  }, [isAuthenticated]);

  return (
    <>
      <HStack p={4} justify="space-between" align="center" spacing={4}>
        <Image
          src={Cheapest}
          height="50px"
          width="auto"
          alt="Cheapest App Logo"
        />

        <Text fontSize="lg" fontWeight="semibold" color="blue.600">
          Cheapest App
        </Text>

        <Spacer />

        <HStack spacing={3}>
          {isAuthenticated && (
            <Button colorScheme="blue" size="sm" onClick={onAddProductClick}>
              Add Product
            </Button>
          )}

          {isAuthenticated ? (
            <Box position="relative" ref={menuRef}>
              <Button
                size="sm"
                colorScheme="green"
                rightIcon={<ChevronDownIcon />}
                onClick={() => setIsUserMenuOpen((open) => !open)}
              >
                {getUserDisplayName()}
              </Button>

              {isUserMenuOpen && (
                <VStack
                  align="stretch"
                  spacing={0}
                  position="absolute"
                  top="calc(100% + 8px)"
                  right={0}
                  bg="chakra-body-bg"
                  borderWidth="1px"
                  borderRadius="md"
                  boxShadow="lg"
                  minW="220px"
                  zIndex={1500}
                  overflow="hidden"
                >
                  <Box px={4} py={3}>
                    <Text fontWeight="semibold">{getUserDisplayName()}</Text>
                    <Text fontSize="sm" color="gray.500">
                      {user?.email}
                    </Text>
                  </Box>
                  <Divider />
                  <Button
                    variant="ghost"
                    justifyContent="flex-start"
                    leftIcon={<FaKey />}
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      openModal("changepassword");
                    }}
                  >
                    Change password
                  </Button>
                  <Button
                    variant="ghost"
                    justifyContent="flex-start"
                    leftIcon={<FaSignOutAlt />}
                    color="red.500"
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      logout();
                    }}
                  >
                    Log out
                  </Button>
                </VStack>
              )}
            </Box>
          ) : (
            <HStack spacing={2}>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<FaSignInAlt />}
                onClick={() => openModal("signin")}
              >
                Sign In
              </Button>
              <Button
                colorScheme="blue"
                size="sm"
                leftIcon={<FaUserPlus />}
                onClick={() => openModal("signup")}
              >
                Sign Up
              </Button>
            </HStack>
          )}

          <ColorModeButton />
        </HStack>
      </HStack>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        defaultTab={authModalTab}
      />
    </>
  );
};

export default NavBar;
