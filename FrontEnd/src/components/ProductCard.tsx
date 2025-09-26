import { Box, Image, Text, HStack, IconButton, useDisclosure } from "@chakra-ui/react";
import { ChevronLeftIcon, ChevronRightIcon } from "@chakra-ui/icons";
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
      setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    }
  };

  return (
    <Box
      borderWidth="1px"
      borderRadius="lg"
      overflow="hidden"
      boxShadow="md"
      p={4}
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
      
      <Box p={2}>
        <Text
          fontWeight="bold"
          cursor="pointer"
          onClick={() => onTitleClick?.(product.id)}
          _hover={{ textDecoration: "underline", color: "blue.500" }}
        >
          {product.title}
        </Text>
        <Text color="gray.600">${product.price}</Text>
        {hasImages && images.length > 1 && (
          <Text fontSize="xs" color="gray.500" mt={1}>
            {images.length} images
          </Text>
        )}
      </Box>
    </Box>
  );
};

export default ProductCard;
