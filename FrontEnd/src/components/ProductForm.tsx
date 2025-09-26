import React, { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import {
  Box,
  Button,
  Input,
  Textarea,
  VStack,
  Text,
  Heading,
  Flex,
  IconButton,
  Badge,
  Card,
  HStack,
} from "@chakra-ui/react";
import { Field } from "@ark-ui/react";
import { CloseIcon } from "@chakra-ui/icons";
import { FaMapMarkerAlt, FaSave, FaArrowLeft } from "react-icons/fa";
import ShopPicker from "./ShopPicker";
import useAddProduct from "./Hooks/useAddProduct";
import useCollections from "./Hooks/useCollections";
import type { GoogleShop, NearbyShop } from "./types/shops";
import ImageUpload from "./ImageUpload";

interface ProductFormProps {
  onClose: () => void;
}

const productSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  price: z.number().positive("Price must be greater than 0"),
  description: z.string().optional(),
  collection: z.number().positive("Please select a collection"),
});

type ProductFormValues = z.infer<typeof productSchema>;

const ProductForm: React.FC<ProductFormProps> = ({ onClose }) => {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      title: "",
      price: 0,
      description: "",
      collection: 0,
    },
  });

  const addProductMutation = useAddProduct();
  const { data: collections = [] } = useCollections();

  const [selectedShop, setSelectedShop] = useState<
    GoogleShop | NearbyShop | null
  >(null);
  const [isShopPickerOpen, setIsShopPickerOpen] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "warning" | null;
    message: string;
  }>({ type: null, message: "" });

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error("Error getting location:", error);
          showNotification(
            "warning",
            "Could not get your location. Please enable location services."
          );
        }
      );
    }
  }, []);

  const showNotification = (
    type: "success" | "error" | "warning",
    message: string
  ) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification({ type: null, message: "" });
    }, 5000);
  };

  // Image upload logic
  const handleFilesAdded = (files: File[]) => {
    setImages((prev) => [...prev, ...files]);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setPreviews((prev) => [...prev, e.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemove = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: ProductFormValues) => {
    if (!selectedShop || !userLocation) {
      showNotification(
        "error",
        "Please select a shop and ensure location is available."
      );
      return;
    }

    try {
      const formData = new FormData();
      formData.set("title", data.title);
      formData.set("price", data.price.toString());
      formData.set("collection", data.collection.toString());
      if (data.description) formData.set("description", data.description);

      const shopLat =
        "lat" in selectedShop ? selectedShop.lat : selectedShop.latitude;
      const shopLng =
        "lng" in selectedShop ? selectedShop.lng : selectedShop.longitude;

      formData.set("shop_latitude", shopLat.toFixed(10));
      formData.set("shop_longitude", shopLng.toFixed(10));
      formData.set("user_latitude", userLocation.lat.toFixed(10));
      formData.set("user_longitude", userLocation.lng.toFixed(10));

      if ("place_id" in selectedShop)
        formData.set("shop_place_id", selectedShop.place_id);
      formData.set("shop_name", selectedShop.name);
      formData.set("shop_address", selectedShop.address);

      images.forEach((image) => {
        formData.append("uploaded_images", image);
      });

      await addProductMutation.mutateAsync(formData);

      showNotification("success", "Product created successfully!");

      reset();
      setSelectedShop(null);
      setImages([]);
      setPreviews([]);

      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error: any) {
      console.error("Error creating product:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to create product. Please try again.";
      showNotification("error", errorMessage);
    }
  };

  return (
    // Main scrollable container
    <Box
      h="100vh"
      overflowY="auto"
      bg="gray.50"
      css={{
        "&::-webkit-scrollbar": {
          width: "8px",
        },
        "&::-webkit-scrollbar-track": {
          width: "10px",
        },
        "&::-webkit-scrollbar-thumb": {
          background: "#CBD5E0",
          borderRadius: "24px",
        },
      }}
    >
      <Box maxW="2xl" mx="auto" p={6} pb={10}>
        {/* Fixed header */}
        <Box position="sticky" top={0} bg="gray.50" zIndex={10} pb={4} mb={2}>
          <HStack>
            <IconButton aria-label="Go back" onClick={onClose} variant="ghost">
              <FaArrowLeft />
            </IconButton>
            <Heading size="lg">Add New Product</Heading>
          </HStack>
        </Box>

        {/* Notification */}
        {notification.type && (
          <Box
            p={4}
            bg={
              notification.type === "success"
                ? "green.50"
                : notification.type === "error"
                ? "red.50"
                : "yellow.50"
            }
            borderLeftWidth="4px"
            borderLeftColor={
              notification.type === "success"
                ? "green.500"
                : notification.type === "error"
                ? "red.500"
                : "yellow.500"
            }
            borderRadius="md"
            mb={6}
          >
            <Flex justify="space-between" align="center">
              <Text fontWeight="medium">{notification.message}</Text>
              <IconButton
                aria-label="Close notification"
                size="sm"
                variant="ghost"
                onClick={() => setNotification({ type: null, message: "" })}
              >
                <CloseIcon />
              </IconButton>
            </Flex>
          </Box>
        )}

        {/* Form Card */}
        <Card p={6}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <VStack gap={6} align="stretch">
              {/* Product Title */}
              <Field.Root>
                <Field.Label>Product Title *</Field.Label>
                <Controller
                  name="title"
                  control={control}
                  render={({ field }) => (
                    <Input
                      placeholder="Enter product title"
                      {...field}
                      borderColor={errors.title ? "red.300" : "gray.200"}
                    />
                  )}
                />
                {errors.title && (
                  <Field.ErrorText>{errors.title.message}</Field.ErrorText>
                )}
              </Field.Root>

              {/* Price */}
              <Field.Root>
                <Field.Label>Price (€) *</Field.Label>
                <Controller
                  name="price"
                  control={control}
                  render={({ field: { onChange, value, ...rest } }) => (
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="Enter price"
                      value={value || ""}
                      onChange={(e) =>
                        onChange(parseFloat(e.target.value) || 0)
                      }
                      borderColor={errors.price ? "red.300" : "gray.200"}
                      {...rest}
                    />
                  )}
                />
                {errors.price && (
                  <Field.ErrorText>{errors.price.message}</Field.ErrorText>
                )}
              </Field.Root>

              {/* Description */}
              <Field.Root>
                <Field.Label>Description</Field.Label>
                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <Textarea
                      placeholder="Enter product description (optional)"
                      rows={3}
                      resize="vertical"
                      {...field}
                    />
                  )}
                />
              </Field.Root>

              {/* Collection */}
              <Field.Root>
                <Field.Label>Collection *</Field.Label>
                <Controller
                  name="collection"
                  control={control}
                  render={({ field: { onChange, value, ...rest } }) => (
                    <select
                      style={{
                        width: "100%",
                        padding: "8px",
                        borderRadius: "6px",
                        borderWidth: "1px",
                        borderColor: errors.collection ? "#FC8181" : "#E2E8F0",
                        borderStyle: "solid",
                        fontSize: "16px",
                        backgroundColor: "white",
                      }}
                      value={value || ""}
                      onChange={(e) => onChange(parseInt(e.target.value) || 0)}
                      {...rest}
                    >
                      <option value="">Select a collection</option>
                      {collections.map((collection: any) => (
                        <option key={collection.id} value={collection.id}>
                          {collection.title}
                        </option>
                      ))}
                    </select>
                  )}
                />
                {errors.collection && (
                  <Field.ErrorText>{errors.collection.message}</Field.ErrorText>
                )}
              </Field.Root>

              {/* Shop Selection */}
              <Field.Root>
                <Field.Label>Shop Location * (50m radius)</Field.Label>
                {selectedShop ? (
                  <Box
                    border="1px"
                    borderColor="gray.200"
                    borderRadius="md"
                    p={4}
                  >
                    <Flex justify="space-between" align="start">
                      <Box>
                        <Text fontWeight="semibold">{selectedShop.name}</Text>
                        <Text fontSize="sm" color="gray.600">
                          {selectedShop.address}
                        </Text>
                        {"rating" in selectedShop && selectedShop.rating && (
                          <Badge colorScheme="green" mt={1}>
                            ⭐ {selectedShop.rating}
                          </Badge>
                        )}
                      </Box>
                      <IconButton
                        aria-label="Remove shop"
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelectedShop(null)}
                      >
                        <CloseIcon />
                      </IconButton>
                    </Flex>
                  </Box>
                ) : (
                  <Button
                    onClick={() => setIsShopPickerOpen(true)}
                    variant="outline"
                    w="full"
                  >
                    <FaMapMarkerAlt style={{ marginRight: 6 }} />
                    Find Nearby Shops (50m radius)
                  </Button>
                )}
              </Field.Root>

              {/* Image Upload */}
              <Field.Root>
                <Field.Label>Product Images</Field.Label>
                <ImageUpload
                  images={images}
                  previews={previews}
                  onRemove={handleRemove}
                  onFilesAdded={handleFilesAdded}
                />
              </Field.Root>

              {/* Location Status */}
              {!userLocation && (
                <Box
                  bg="orange.50"
                  border="1px"
                  borderColor="orange.200"
                  borderRadius="md"
                  p={4}
                >
                  <Text fontWeight="medium" color="orange.800">
                    ⚠️ Location Required!
                  </Text>
                  <Text fontSize="sm" color="orange.700">
                    Please enable location services to add products.
                  </Text>
                </Box>
              )}

              {/* Submit Button - Sticky at bottom */}
              <Box
                position="sticky"
                bottom={0}
                bg="white"
                pt={4}
                mt={6}
                borderTop="1px solid"
                borderColor="gray.100"
              >
                <Button
                  type="submit"
                  colorScheme="blue"
                  size="lg"
                  w="full"
                  isLoading={isSubmitting || addProductMutation.isPending}
                  loadingText="Creating Product..."
                  disabled={!selectedShop || !userLocation}
                >
                  <FaSave style={{ marginRight: 6 }} />
                  Create Product
                </Button>
              </Box>
            </VStack>
          </form>
        </Card>

        {/* Shop Picker Modal */}
        <ShopPicker
          isOpen={isShopPickerOpen}
          onClose={() => setIsShopPickerOpen(false)}
          onShopSelect={(shop) => {
            setSelectedShop(shop);
            setIsShopPickerOpen(false);
          }}
          selectedShop={selectedShop}
        />
      </Box>
    </Box>
  );
};

export default ProductForm;
