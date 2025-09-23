import { useState, useEffect } from "react";
import {
  Box,
  Button,
  VStack,
  Text,
  Flex,
  Badge,
  Spinner,
  HStack,
  Input,
  Alert,
  AlertTitle,
  AlertDescription,
} from "@chakra-ui/react";
import { Icon } from "@chakra-ui/react";
import { WarningIcon } from "@chakra-ui/icons";
import { Dialog } from "@ark-ui/react/dialog";
import { Tabs } from "@ark-ui/react/tabs";
import { CloseIcon, SearchIcon } from "@chakra-ui/icons";
import { FaMapMarkerAlt, FaStore } from "react-icons/fa";
import { useGoogleNearbyShops } from "./Hooks/useGoogleNearbyShops";
import type { GoogleShop, NearbyShop } from "./types/shops";
//import { useCustomNearbyShops } from "./Hooks/useCustomNearyShop";

interface ShopPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onShopSelect: (shop: GoogleShop | NearbyShop | null) => void;
  selectedShop?: GoogleShop | NearbyShop | null;
}

const ShopPicker: React.FC<ShopPickerProps> = ({
  isOpen,
  onClose,
  onShopSelect,
  selectedShop,
}) => {
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  // Fetch Google nearby shops (50m radius)
  const {
    data: googleShops = [],
    isLoading: googleLoading,
    error: googleError,
  } = useGoogleNearbyShops({
    lat: userLocation?.lat || null,
    lng: userLocation?.lng || null,
    radiusMeters: 50,
    enabled: isOpen && !!userLocation,
  });

  // Fetch custom nearby shops (50m radius)
  // const {
  //   data: customShops = [],
  //   isLoading: customLoading,
  //   error: customError,
  // } = useCustomNearbyShops({
  //   lat: userLocation?.lat || null,
  //   lng: userLocation?.lng || null,
  //   radiusMeters: 50,
  //   enabled: isOpen && !!userLocation,
  // });

  // Get user location when modal opens
  useEffect(() => {
    if (isOpen && !userLocation) {
      requestLocation();
    }
  }, [isOpen, userLocation]);

  const requestLocation = () => {
    setIsGettingLocation(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by this browser.");
      setIsGettingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setIsGettingLocation(false);
      },
      (error) => {
        let errorMessage = "Failed to get location.";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location access denied by user.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information is unavailable.";
            break;
          case error.TIMEOUT:
            errorMessage = "Location request timed out.";
            break;
        }
        setLocationError(errorMessage);
        setIsGettingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  // Filter shops based on search query
  const filteredGoogleShops = googleShops.filter(
    (shop) =>
      shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      shop.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // const filteredCustomShops = customShops.filter(
  //   (shop) =>
  //     shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
  //     shop.address.toLowerCase().includes(searchQuery.toLowerCase())
  // );

  const handleShopSelect = (shop: GoogleShop | NearbyShop) => {
    onShopSelect(shop);
    onClose();
  };

  const handleClearSelection = () => {
    onShopSelect(null);
  };

  const isLoading = googleLoading || isGettingLocation; //customLoading;

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content
          style={{ overflow: "auto", maxHeight: "90vh", width: "72rem" }}
        >
          <Dialog.Title>
            <Flex align="center" gap={2}>
              <FaMapMarkerAlt />
              Choose Shop (50m radius)
            </Flex>
          </Dialog.Title>
          <Button
            aria-label="Close"
            position="absolute"
            top={4}
            right={4}
            size="sm"
            variant="ghost"
            onClick={onClose}
          >
            <CloseIcon />
          </Button>
          <Box as="section" mt={4}>
            <VStack gap={4} align="stretch">
              {/* Current Selection */}
              {selectedShop && (
                <Box
                  bg="blue.50"
                  borderColor="blue.200"
                  borderWidth="1px"
                  borderRadius="md"
                  p={4}
                >
                  <Flex justify="space-between" align="center">
                    <Box>
                      <Text fontWeight="semibold" color="blue.800">
                        Selected: {selectedShop.name}
                      </Text>
                      <Text fontSize="sm" color="blue.600">
                        {selectedShop.address}
                      </Text>
                    </Box>
                    <Button
                      size="sm"
                      onClick={handleClearSelection}
                      variant="ghost"
                      colorScheme="red"
                    >
                      <CloseIcon mr={2} />
                      Clear
                    </Button>
                  </Flex>
                </Box>
              )}

              {/* Location Status */}
              {!userLocation && !isGettingLocation && (
                // ...inside your Alert.Root
                <Alert status="warning" borderRadius="md">
                  <Icon
                    as={WarningIcon}
                    boxSize={5}
                    mr={2}
                    color="orange.400"
                  />
                  <Box>
                    <AlertTitle>📍 Location Required</AlertTitle>
                    <AlertDescription>
                      We need your location to find nearby shops within 50
                      meters.
                    </AlertDescription>
                    {locationError && (
                      <Text fontSize="sm" color="red.600" mt={2}>
                        {locationError}
                      </Text>
                    )}
                    <Button
                      onClick={requestLocation}
                      colorScheme="blue"
                      variant="outline"
                      size="sm"
                      mt={3}
                    >
                      <FaMapMarkerAlt style={{ marginRight: 6 }} />
                      Get My Location
                    </Button>
                  </Box>
                </Alert>
              )}

              {/* Loading State */}
              {isLoading && (
                <Flex justify="center" align="center" p={8}>
                  <VStack gap={3}>
                    <Spinner size="lg" color="blue.500" />
                    <Text color="gray.600">
                      {isGettingLocation
                        ? "Getting your location..."
                        : "Finding nearby shops..."}
                    </Text>
                  </VStack>
                </Flex>
              )}

              {/* Search Input */}
              {userLocation && !isLoading && (
                <Box position="relative">
                  <Input
                    placeholder="Search shops by name or address..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    bg="white"
                    pl="40px"
                  />
                  <Box
                    position="absolute"
                    left="3"
                    top="50%"
                    transform="translateY(-50%)"
                    color="gray.400"
                  >
                    <SearchIcon />
                  </Box>
                  {searchQuery && (
                    <Button
                      aria-label="Close"
                      position="absolute"
                      top={4}
                      right={4}
                      size="sm"
                      variant="ghost"
                      onClick={onClose}
                    >
                      <CloseIcon />
                    </Button>
                  )}
                </Box>
              )}

              {/* Shop Lists */}
              {userLocation && !isLoading && (
                <Tabs.Root defaultValue="google">
                  <Tabs.List>
                    <Tabs.Trigger value="google">
                      Google Places ({filteredGoogleShops.length})
                    </Tabs.Trigger>
                    {/* <Tabs.Trigger value="custom">
                      Custom Shops ({filteredCustomShops.length})
                    </Tabs.Trigger> */}
                  </Tabs.List>

                  <Tabs.Content value="google">
                    <VStack
                      gap={3}
                      align="stretch"
                      maxH="400px"
                      overflowY="auto"
                    >
                      {googleError && (
                        <Alert status="error" borderRadius="md">
                          <Icon
                            as={WarningIcon}
                            boxSize={5}
                            mr={2}
                            color="red.400"
                          />
                          <AlertDescription>
                            Error loading Google shops. Please try again.
                          </AlertDescription>
                        </Alert>
                      )}

                      {filteredGoogleShops.length === 0 && !googleError && (
                        <Box p={8} textAlign="center">
                          <Text color="gray.500">
                            {searchQuery
                              ? `No Google shops found matching "${searchQuery}"`
                              : "No Google shops found within 50 meters."}
                          </Text>
                        </Box>
                      )}

                      {filteredGoogleShops.map((shop) => (
                        <Box
                          key={shop.place_id}
                          cursor="pointer"
                          onClick={() => handleShopSelect(shop)}
                          _hover={{ bg: "gray.50" }}
                          borderWidth="1px"
                          borderColor={
                            selectedShop &&
                            "place_id" in selectedShop &&
                            selectedShop.place_id === shop.place_id
                              ? "blue.300"
                              : "gray.200"
                          }
                          borderRadius="md"
                          p={4}
                        >
                          <Flex justify="space-between" align="start">
                            <Box flex="1">
                              <HStack mb={1}>
                                <FaStore color="green" />
                                <Text fontWeight="semibold">{shop.name}</Text>
                              </HStack>
                              <Text fontSize="sm" color="gray.600" mb={2}>
                                {shop.address}
                              </Text>
                              <HStack>
                                {shop.rating && (
                                  <Badge colorScheme="green">
                                    ⭐ {shop.rating}
                                  </Badge>
                                )}
                                <Badge colorScheme="blue">
                                  {shop.distance}m away
                                </Badge>
                                {shop.is_open && (
                                  <Badge colorScheme="green">Open</Badge>
                                )}
                              </HStack>
                            </Box>
                          </Flex>
                        </Box>
                      ))}
                    </VStack>
                  </Tabs.Content>

                  <Tabs.Content value="custom">
                    <VStack
                      gap={3}
                      align="stretch"
                      maxH="400px"
                      overflowY="auto"
                    >
                      {/* {customError && (
                        <Alert status="error" borderRadius="md">
                          <Icon
                            as={WarningIcon}
                            boxSize={5}
                            mr={2}
                            color="red.400"
                          />
                          <AlertDescription>
                            Error loading custom shops. Please try again.
                          </AlertDescription>
                        </Alert>
                      )} */}

                      {/* {filteredCustomShops.length === 0 && !customError && (
                        <Box p={8} textAlign="center">
                          <Text color="gray.500">
                            {searchQuery
                              ? `No custom shops found matching "${searchQuery}"`
                              : "No custom shops found within 50 meters."}
                          </Text>
                        </Box>
                      )}

                      {filteredCustomShops.map((shop) => (
                        <Box
                          key={shop.id}
                          cursor="pointer"
                          onClick={() => handleShopSelect(shop)}
                          _hover={{ bg: "gray.50" }}
                          borderWidth="1px"
                          borderColor={
                            selectedShop &&
                            "id" in selectedShop &&
                            selectedShop.id === shop.id
                              ? "blue.300"
                              : "gray.200"
                          }
                          borderRadius="md"
                          p={4}
                        >
                          <Flex justify="space-between" align="start">
                            <Box flex="1">
                              <HStack mb={1}>
                                <FaStore color="blue" />
                                <Text fontWeight="semibold">{shop.name}</Text>
                              </HStack>
                              <Text fontSize="sm" color="gray.600" mb={2}>
                                {shop.address}
                              </Text>
                              <HStack>
                                <Badge colorScheme="purple">Custom Shop</Badge>
                                {shop.distance && (
                                  <Badge colorScheme="blue">
                                    {shop.distance}m away
                                  </Badge>
                                )}
                              </HStack>
                            </Box>
                          </Flex>
                        </Box>
                      ))} */}
                    </VStack>
                  </Tabs.Content>
                </Tabs.Root>
              )}
            </VStack>
          </Box>
          <Flex justify="flex-end" mt={6}>
            <Button onClick={onClose}>Close</Button>
          </Flex>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
};

export default ShopPicker;
