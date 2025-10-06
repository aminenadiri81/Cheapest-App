import {
  Box,
  Image,
  Text,
  HStack,
  IconButton,
  VStack,
  Badge,
} from "@chakra-ui/react";
import { ChevronLeftIcon, ChevronRightIcon } from "@chakra-ui/icons";
import { FaStore, FaMapMarkerAlt } from "react-icons/fa";
import { useState } from "react";
import type { FetchProducts } from "./Hooks/useProducts";

interface Props {
  product: FetchProducts;
  onTitleClick?: (productId: number) => void;
}

const ProductCard = ({ product, onTitleClick }: Props) => {
  const hasImages = product.images && product.images.length > 0;
  const images = hasImages ? product.images : [];
  const placeholderImage = "https://picsum.photos/300/200?grayscale";
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const nextImage = () => {
    if (images.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }
  };

  const prevImage = () => {
    if (images.length > 1) {
      setCurrentImageIndex(
        (prev) => (prev - 1 + images.length) % images.length
      );
    }
  };

  return (
    <Box
      borderWidth="1px"
      borderRadius="lg"
      overflow="hidden"
      boxShadow="md"
      p={4}
      bg="white"
    >
      {/* Image Display */}
      {hasImages ? (
        <Box position="relative" mb={2}>
          <Image
            src={images[currentImageIndex].image}
            alt={`${product.title} - Image ${currentImageIndex + 1}`}
            borderRadius="md"
            w="100%"
            h="200px"
            objectFit="cover"
          />

          {/* Navigation arrows for multiple images */}
          {images.length > 1 && (
            <>
              <IconButton
                aria-label="Previous image"
                icon={<ChevronLeftIcon />}
                position="absolute"
                left={2}
                top="50%"
                transform="translateY(-50%)"
                size="sm"
                bg="blackAlpha.600"
                color="white"
                _hover={{ bg: "blackAlpha.700" }}
                onClick={prevImage}
              />
              <IconButton
                aria-label="Next image"
                icon={<ChevronRightIcon />}
                position="absolute"
                right={2}
                top="50%"
                transform="translateY(-50%)"
                size="sm"
                bg="blackAlpha.600"
                color="white"
                _hover={{ bg: "blackAlpha.700" }}
                onClick={nextImage}
              />

              {/* Image counter */}
              <Box
                position="absolute"
                bottom={2}
                right={2}
                bg="blackAlpha.600"
                color="white"
                px={2}
                py={1}
                borderRadius="md"
                fontSize="xs"
              >
                {currentImageIndex + 1} / {images.length}
              </Box>
            </>
          )}
        </Box>
      ) : (
        // No images - show placeholder
        <Image
          src={placeholderImage}
          alt={product.title}
          borderRadius="md"
          mb={2}
          w="100%"
          h="200px"
          objectFit="cover"
        />
      )}

      {/* Product Information */}
      <VStack align="start" spacing={3}>
        {/* Title and Price */}
        <Box w="full">
          <Text
            fontWeight="bold"
            fontSize="lg"
            cursor="pointer"
            onClick={() => onTitleClick?.(product.id)}
            _hover={{ textDecoration: "underline", color: "blue.500" }}
            mb={1}
          >
            {product.title}
          </Text>
          <Text color="green.600" fontWeight="semibold" fontSize="xl">
            €{product.price}
          </Text>
          {product.description && (
            <Text fontSize="sm" color="gray.600" mt={2} noOfLines={2}>
              {product.description}
            </Text>
          )}
        </Box>

        {/* Shop Information - THE KEY ADDITION! */}
        {(product.shop_name || product.shop_address) && (
          <Box
            bg="blue.50"
            p={3}
            borderRadius="md"
            w="full"
            borderWidth="1px"
            borderColor="blue.200"
          >
            <VStack align="start" spacing={1}>
              {product.shop_name && (
                <HStack>
                  <FaStore color="#3182CE" />
                  <Text fontWeight="semibold" color="blue.800" fontSize="sm">
                    {product.shop_name}
                  </Text>
                </HStack>
              )}
              {product.shop_address && (
                <HStack align="start">
                  <FaMapMarkerAlt
                    color="#718096"
                    size="12px"
                    style={{ marginTop: "2px" }}
                  />
                  <Text fontSize="xs" color="gray.600" lineHeight="1.3">
                    {product.shop_address}
                  </Text>
                </HStack>
              )}
            </VStack>
          </Box>
        )}

        {/* Image count and date */}
        <HStack justify="space-between" w="full">
          {hasImages && images.length > 1 && (
            <Badge colorScheme="gray" variant="subtle">
              📸 {images.length} images
            </Badge>
          )}
          <Text fontSize="xs" color="gray.500">
            {new Date(product.created_at).toLocaleDateString()}
          </Text>
        </HStack>
      </VStack>
    </Box>
  );
};

export default ProductCard;
