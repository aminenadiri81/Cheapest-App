import {
  Box,
  Image,
  Text,
  Spinner,
  Divider,
  Badge,
  HStack,
  VStack,
  IconButton,
} from "@chakra-ui/react";
import { ChevronLeftIcon, ChevronRightIcon } from "@chakra-ui/icons";
import { useState } from "react";
import { MdStore, MdCalendarToday } from "react-icons/md";
import type { FetchProducts } from "./Hooks/useProducts";
import useCollections from "./Hooks/useCollections";

interface Props {
  product?: FetchProducts;
  isLoading: boolean;
}

function getCollectionTitle(
  collectionId: number,
  collections: { id: number; title: string }[]
): string {
  const found = collections.find((c) => c.id === collectionId);
  return found ? found.title : `Collection #${collectionId}`;
}

// Format date to be more readable
function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// Get API key from .env (Vite or CRA)
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_PLACES_API_KEY;

const ProductDetails = ({ product, isLoading }: Props) => {
  const { data: collections = [], isLoading: loadingCollections } =
    useCollections();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  if (isLoading || loadingCollections) return <Spinner size="xl" />;
  if (!product) return <Text>Select a product to see details.</Text>;

  // Google Maps Embed URL
  const mapUrl = `https://www.google.com/maps/embed/v1/place?key=${GOOGLE_MAPS_API_KEY}&q=${product.latitude},${product.longitude}`;

  const nextImage = () => {
    if (product.images && product.images.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % product.images.length);
    }
  };

  const prevImage = () => {
    if (product.images && product.images.length > 1) {
      setCurrentImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length);
    }
  };

  return (
    <Box borderWidth="1px" borderRadius="lg" boxShadow="md" p={6} w="100%">
      {/* Product Images */}
      {product.images && product.images.length > 0 ? (
        <Box mb={6}>
          <Text fontWeight="semibold" mb={3}>
            Product Images ({product.images.length}):
          </Text>
          
          <Box position="relative">
            <Image
              src={product.images[currentImageIndex].image}
              alt={`${product.title} - Image ${currentImageIndex + 1}`}
              borderRadius="md"
              w="100%"
              maxH="500px"
              objectFit="contain"
              border="1px solid"
              borderColor="gray.200"
            />
            
            {/* Navigation arrows for multiple images */}
            {product.images.length > 1 && (
              <>
                <IconButton
                  aria-label="Previous image"
                  icon={<ChevronLeftIcon />}
                  position="absolute"
                  left={4}
                  top="50%"
                  transform="translateY(-50%)"
                  size="lg"
                  bg="blackAlpha.600"
                  color="white"
                  _hover={{ bg: "blackAlpha.700" }}
                  onClick={prevImage}
                />
                <IconButton
                  aria-label="Next image"
                  icon={<ChevronRightIcon />}
                  position="absolute"
                  right={4}
                  top="50%"
                  transform="translateY(-50%)"
                  size="lg"
                  bg="blackAlpha.600"
                  color="white"
                  _hover={{ bg: "blackAlpha.700" }}
                  onClick={nextImage}
                />
                
                {/* Image counter */}
                <Box
                  position="absolute"
                  bottom={4}
                  right={4}
                  bg="blackAlpha.700"
                  color="white"
                  px={3}
                  py={2}
                  borderRadius="md"
                  fontSize="sm"
                  fontWeight="medium"
                >
                  {currentImageIndex + 1} / {product.images.length}
                </Box>
              </>
            )}
          </Box>
        </Box>
      ) : (
        // No images - show placeholder
        <Image
          src="https://picsum.photos/400/300?grayscale"
          alt={product.title}
          borderRadius="md"
          mb={6}
          w="100%"
          maxH="300px"
          objectFit="contain"
        />
      )}

      {/* Product Title */}
      <Text fontSize="2xl" fontWeight="bold" mb={4}>
        {product.title}
      </Text>

      {/* Key Information Grid */}
      <VStack align="stretch" spacing={4} mb={6}>
        {/* Shop Information */}
        <Box borderWidth="1px" borderRadius="md" p={4} bg="blue.50">
          <HStack mb={2}>
            <MdStore size={18} />
            <Text fontWeight="semibold" color="blue.700">
              Shop Information
            </Text>
          </HStack>
          <Text>
            <strong>Shop Name:</strong> {product.shop_name}
          </Text>
          {product.shop_address && (
            <Text>
              <strong>Address:</strong> {product.shop_address}
            </Text>
          )}
        </Box>

        {/* Product Information */}
        <Box borderWidth="1px" borderRadius="md" p={4} bg="green.50">
          <Text fontWeight="semibold" color="green.700" mb={2}>
            Product Details
          </Text>
          <HStack wrap="wrap" spacing={4}>
            <Badge colorScheme="green" fontSize="sm" p={2}>
              Price: ${product.price}
            </Badge>
            <Badge colorScheme="blue" fontSize="sm" p={2}>
              {getCollectionTitle(product.collection, collections)}
            </Badge>
          </HStack>
        </Box>

        {/* Added Information */}
        <Box borderWidth="1px" borderRadius="md" p={4} bg="purple.50">
          <HStack mb={2}>
            <MdCalendarToday size={18} />
            <Text fontWeight="semibold" color="purple.700">
              Added Information
            </Text>
          </HStack>
          <Text>
            <strong>Date Added:</strong> {formatDate(product.created_at)}
          </Text>
          {/* Note: You might need to add user information to your API response */}
          {/* <Text><strong>Added By:</strong> {product.added_by_username || 'Unknown User'}</Text> */}
        </Box>
      </VStack>

      {/* Description */}
      {product.description && product.description.trim() !== "" && (
        <Box mb={4}>
          <Text fontWeight="semibold" mb={2}>
            Description:
          </Text>
          <Text color="gray.600" lineHeight="1.6">
            {product.description}
          </Text>
        </Box>
      )}

      <Divider my={4} />

      {/* Map */}
      <Box>
        <Text fontWeight="semibold" mb={3}>
          Location on Map:
        </Text>
        <Box w="100%" h="300px" borderRadius="md" overflow="hidden">
          <iframe
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            allowFullScreen
            src={mapUrl}
            title="Google Maps Location"
          />
        </Box>
      </Box>
    </Box>
  );
};

export default ProductDetails;
