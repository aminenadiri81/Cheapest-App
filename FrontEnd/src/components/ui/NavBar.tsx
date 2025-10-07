import {
  Avatar,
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
import { FaSignInAlt, FaSignOutAlt, FaUserPlus, FaBox } from "react-icons/fa";
import { useState, useRef } from "react";
import Cheapest from "../assets/Cheapest.webp";
import { ColorModeButton } from "./color-mode";
import { useAuth } from "../../components/context/AuthContext";
import AuthModal from "../../components/AuthModal";

interface NavBarProps {
  onAddProductClick: () => void;
  onMyProductsClick: () => void;
}

const NavBar = ({ onAddProductClick, onMyProductsClick }: NavBarProps) => {
  const { user, isAuthenticated, logout } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<"signin" | "signup">(
    "signin"
  );
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useOutsideClick({
    ref: menuRef as React.RefObject<HTMLElement>,
    handler: () => setIsUserMenuOpen(false),
    enabled: isUserMenuOpen,
  });

  const openModal = (tab: "signin" | "signup") => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  const closeModal = () => {
    setIsAuthModalOpen(false);
  };

  const getUserDisplayName = () => {
    if (user?.first_name && user?.last_name) {
      return `${user.first_name} ${user.last_name}`;
    }
    return user?.username || user?.email || "User";
  };

  const handleLogout = () => {
    setIsUserMenuOpen(false);
    logout();
  };

  const handleMyProducts = () => {
    setIsUserMenuOpen(false);
    onMyProductsClick();
  };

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
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              >
                <HStack spacing={2}>
                  <Avatar size="sm" name={getUserDisplayName()} />
                  <Text>{user?.email}</Text>
                </HStack>
              </Button>

              {isUserMenuOpen && (
                <VStack
                  align="stretch"
                  spacing={0}
                  position="absolute"
                  top="calc(100% + 8px)"
                  right={0}
                  bg="white"
                  _dark={{ bg: "gray.800" }}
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
                    leftIcon={<FaBox />}
                    onClick={handleMyProducts}
                    borderRadius={0}
                  >
                    My Products
                  </Button>
                  <Divider />
                  <Button
                    variant="ghost"
                    justifyContent="flex-start"
                    leftIcon={<FaSignOutAlt />}
                    color="red.500"
                    onClick={handleLogout}
                    borderRadius={0}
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

      {!isAuthenticated && (
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={closeModal}
          defaultTab={authModalTab}
        />
      )}
    </>
  );
};

export default NavBar;
