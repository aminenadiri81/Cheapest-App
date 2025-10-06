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
import { MdStore, MdCalendarToday, MdLocationOn } from "react-icons/md";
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

  // FIX: Use shop coordinates for map (priority: shop_place_id > shop_lat/lng > product lat/lng)
  const mapLatitude = product.shop_latitude || product.latitude;
  const mapLongitude = product.shop_longitude || product.longitude;

  // DEBUG: Log coordinates
  console.log("🗺️ Product Details Map Coordinates:");
  console.log("Shop coords:", product.shop_latitude, product.shop_longitude);
  console.log("Product coords:", product.latitude, product.longitude);
  console.log("Using for map:", mapLatitude, mapLongitude);
  console.log("Shop Place ID:", product.shop_place_id);

  // Create map URL - prioritize Place ID for accuracy
  let mapUrl;
  if (product.shop_place_id) {
    // Use Google Place ID for most accurate location
    mapUrl = `https://www.google.com/maps/embed/v1/place?key=${GOOGLE_MAPS_API_KEY}&q=place_id:${product.shop_place_id}&zoom=18`;
  } else if (mapLatitude && mapLongitude) {
    // Use coordinates as fallback
    mapUrl = `https://www.google.com/maps/embed/v1/place?key=${GOOGLE_MAPS_API_KEY}&q=${mapLatitude},${mapLongitude}&zoom=18`;
  }

  const nextImage = () => {
    if (product.images && product.images.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % product.images.length);
    }
  };

  const prevImage = () => {
    if (product.images && product.images.length > 1) {
      setCurrentImageIndex(
        (prev) => (prev - 1 + product.images.length) % product.images.length
      );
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
        {/* Shop Information - ENHANCED */}
        {(product.shop_name || product.shop_address) && (
          <Box borderWidth="1px" borderRadius="md" p={4} bg="blue.50">
            <HStack mb={2}>
              <MdStore size={18} />
              <Text fontWeight="semibold" color="blue.700">
                Shop Information
              </Text>
            </HStack>
            {product.shop_name && (
              <Text mb={1}>
                <strong>Shop Name:</strong> {product.shop_name}
              </Text>
            )}
            {product.shop_address && (
              <Text mb={1}>
                <strong>Address:</strong> {product.shop_address}
              </Text>
            )}
            {/* Show coordinates for debugging */}
            {product.shop_latitude && product.shop_longitude && (
              <Text fontSize="sm" color="gray.600" mb={1}>
                <strong>Shop Coordinates:</strong> {product.shop_latitude},{" "}
                {product.shop_longitude}
              </Text>
            )}
            {product.shop_place_id && (
              <Text fontSize="sm" color="gray.600">
                <strong>Google Place ID:</strong> {product.shop_place_id}
              </Text>
            )}
          </Box>
        )}

        {/* Product Information */}
        <Box borderWidth="1px" borderRadius="md" p={4} bg="green.50">
          <Text fontWeight="semibold" color="green.700" mb={2}>
            Product Details
          </Text>
          <HStack wrap="wrap" spacing={4}>
            <Badge colorScheme="green" fontSize="sm" p={2}>
              Price: €{product.price}
            </Badge>
            <Badge colorScheme="blue" fontSize="sm" p={2}>
              {getCollectionTitle(product.collection, collections)}
            </Badge>
          </HStack>
        </Box>

        {/* Location Details - NEW DEBUG SECTION */}
        <Box borderWidth="1px" borderRadius="md" p={4} bg="orange.50">
          <HStack mb={2}>
            <MdLocationOn size={18} />
            <Text fontWeight="semibold" color="orange.700">
              Location Details (Debug)
            </Text>
          </HStack>
          <VStack align="start" spacing={1}>
            <Text fontSize="sm">
              <strong>Shop Location:</strong> {product.shop_latitude || "N/A"},{" "}
              {product.shop_longitude || "N/A"}
            </Text>
            <Text fontSize="sm">
              <strong>Product Location:</strong> {product.latitude || "N/A"},{" "}
              {product.longitude || "N/A"}
            </Text>
            <Text fontSize="sm">
              <strong>User Location:</strong> {product.user_latitude || "N/A"},{" "}
              {product.user_longitude || "N/A"}
            </Text>
            <Text fontSize="sm" color="blue.600">
              <strong>Map will show:</strong> {mapLatitude}, {mapLongitude}
            </Text>
          </VStack>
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

      {/* Map - FIXED */}
      <Box>
        <Text fontWeight="semibold" mb={3}>
          Shop Location on Map:
        </Text>
        {mapUrl ? (
          <VStack spacing={3}>
            <Box
              w="100%"
              h="400px"
              borderRadius="md"
              overflow="hidden"
              border="1px solid"
              borderColor="gray.200"
            >
              <iframe
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                src={mapUrl}
                title="Shop Location on Google Maps"
              />
            </Box>

            {/* Map Legend */}
            <Box w="100%" p={3} bg="gray.50" borderRadius="md">
              <VStack align="start" spacing={1}>
                <Text fontSize="sm" color="gray.700" fontWeight="medium">
                  📍 Showing location for:{" "}
                  {product.shop_name || "Product Location"}
                </Text>
                <Text fontSize="xs" color="gray.600">
                  Coordinates: {mapLatitude}, {mapLongitude}
                </Text>
                {product.shop_place_id && (
                  <Text fontSize="xs" color="blue.600">
                    🎯 Using Google Place ID for precise location
                  </Text>
                )}
                {!product.shop_place_id && (
                  <Text fontSize="xs" color="orange.600">
                    ⚠️ Using coordinates - may be less precise
                  </Text>
                )}
              </VStack>
            </Box>
          </VStack>
        ) : (
          <Box
            w="100%"
            h="200px"
            borderRadius="md"
            bg="gray.100"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <VStack>
              <Text color="gray.500" fontWeight="medium">
                No location data available
              </Text>
              <Text fontSize="sm" color="gray.400">
                Cannot display map without coordinates
              </Text>
            </VStack>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default ProductDetails;
