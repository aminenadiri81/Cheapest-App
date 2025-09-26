import { Button, HStack, Image, Spacer, Text } from "@chakra-ui/react";
import Cheapest from "../assets/Cheapest.webp";
import { ColorModeButton } from "./color-mode";

interface NavBarProps {
  onAddProductClick: () => void;
}

const NavBar = ({ onAddProductClick }: NavBarProps) => {
  return (
    <HStack p={4} justify="space-between" align="center">
      <Image src={Cheapest} height="50px" width="auto" alt="Logo" />
      <Text>Nav Bar</Text>
      <Spacer />

      <Button colorScheme="blue" size="sm" onClick={onAddProductClick}>
        Add Product
      </Button>
      <ColorModeButton />
    </HStack>
  );
};

export default NavBar;
