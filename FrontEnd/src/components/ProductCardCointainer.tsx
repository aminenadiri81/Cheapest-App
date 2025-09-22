import { Box } from "@chakra-ui/react";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

const ProductCardCointainer = ({ children }: Props) => {
  return (
    <Box overflow={"hidden"} w={"100%"} h="fit-content" borderRadius="lg">
      {children}
    </Box>
  );
};

export default ProductCardCointainer;
