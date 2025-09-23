import { Box, Image, Text } from "@chakra-ui/react";
import type { FetchProducts } from "./Hooks/useProducts";

interface Props {
  product: FetchProducts;
}

const ProductCard = ({ product }: Props) => {
  const imageUrl =
    product.images && product.images.length > 0
      ? product.images[0].image
      : "https://picsum.photos/300/200?grayscale";

  return (
    <Box
      borderWidth="1px"
      borderRadius="lg"
      overflow="hidden"
      boxShadow="md"
      p={4}
    >
      <Image src={imageUrl} alt={product.title} borderRadius="md" mb={2} />
      <Box p={2}>
        <Text fontWeight="bold">{product.title}</Text>
        <Text color="gray.600">${product.price}</Text>
      </Box>
    </Box>
  );
};

export default ProductCard;
