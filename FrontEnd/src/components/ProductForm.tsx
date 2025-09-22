import React, { useState, useEffect, useRef } from "react";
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
  Image,
  Heading,
  Flex,
  IconButton,
  Badge,
  Card,
  HStack,
} from "@chakra-ui/react";
import { Field } from "@ark-ui/react";

import { CloseIcon, AddIcon } from "@chakra-ui/icons";
import { FaMapMarkerAlt, FaSave, FaArrowLeft } from "react-icons/fa";
import ShopPicker from "./ShopPicker";
import useAddProduct from "./Hooks/useAddProduct";
import useCollections from "./Hooks/useCollections";
import type { GoogleShop, NearbyShop } from "./types/shops";

interface ProductFormProps {
  onClose: () => void;
}

// Form validation schema
const productSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  price: z.number().positive("Price must be greater than 0"),
  description: z.string().optional(),
  collection: z.number().positive("Please select a collection"),
});

type ProductFormValues = z.infer<typeof productSchema>;

const ProductForm: React.FC<ProductFormProps> = ({ onClose }) => {
  // React Hook Form setup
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

  // Hooks
  const addProductMutation = useAddProduct();
  const { data: collections = [] } = useCollections();

  // State variables
  const [selectedShop, setSelectedShop] = useState<
    GoogleShop | NearbyShop | null
  >(null);
  const [isShopPickerOpen, setIsShopPickerOpen] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [notification, setNotification] = useState<{
    type: "success" | "error" | "warning" | null;
    message: string;
  }>({ type: null, message: "" });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Get user location on component mount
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

  // Show notification helper
  const showNotification = (
    type: "success" | "error" | "warning",
    message: string
  ) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification({ type: null, message: "" });
    }, 5000);
  };

  // Handle image upload
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newFiles = Array.from(files);

      // Check file size (max 5MB each)
      const oversizedFiles = newFiles.filter(
        (file) => file.size > 5 * 1024 * 1024
      );
      if (oversizedFiles.length > 0) {
        showNotification(
          "error",
          "Some images exceed 5MB limit and were skipped"
        );
      }

      const validFiles = newFiles.filter(
        (file) => file.size <= 5 * 1024 * 1024
      );
      setUploadedImages((prev) => [...prev, ...validFiles]);

      // Create previews
      validFiles.forEach((file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e.target?.result) {
            setImagePreviews((prev) => [...prev, e.target!.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  // Remove image
  const removeImage = (index: number) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // Form submission handler
  const onSubmit = async (data: ProductFormValues) => {
    if (!selectedShop || !userLocation) {
      showNotification(
        "error",
        "Please select a shop and ensure location is available."
      );
      return;
    }

    try {
      // Create FormData for file upload
      const formData = new FormData();

      // Add form fields
      formData.append("title", data.title);
      formData.append("price", data.price.toString());
      formData.append("collection", data.collection.toString());
      if (data.description) {
        formData.append("description", data.description);
      }

      // Add location data
      const shopLat =
        "lat" in selectedShop ? selectedShop.lat : selectedShop.latitude;
      const shopLng =
        "lng" in selectedShop ? selectedShop.lng : selectedShop.longitude;

      formData.append("latitude", shopLat.toString());
      formData.append("longitude", shopLng.toString());
      formData.append("user_latitude", userLocation.lat.toString());
      formData.append("user_longitude", userLocation.lng.toString());

      // Add shop data
      if ("place_id" in selectedShop) {
        formData.append("shop_place_id", selectedShop.place_id);
      }
      formData.append("shop_name", selectedShop.name);
      formData.append("shop_address", selectedShop.address);

      // Add images
      uploadedImages.forEach((image) => {
        formData.append("uploaded_images", image);
      });

      await addProductMutation.mutateAsync(formData);

      showNotification("success", "Product created successfully!");

      // Reset form
      reset();
      setSelectedShop(null);
      setUploadedImages([]);
      setImagePreviews([]);

      // Close form after success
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
    <Box maxW="2xl" mx="auto" p={6}>
      {/* Header */}
      <HStack mb={6}>
        <IconButton aria-label="Go back" onClick={onClose} variant="ghost">
          <FaArrowLeft />
        </IconButton>
        <Heading size="lg">Add New Product</Heading>
      </HStack>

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
                    onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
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
                    {...field}
                  />
                )}
              />
            </Field.Root>
            // Replace the Collection field section (around line 300-330) with
            this:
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
              <Input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                style={{ display: "none" }}
                ref={fileInputRef}
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                variant="outline"
                w="full"
              >
                <AddIcon style={{ marginRight: 6 }} />
                Add Images (Max 5MB each)
              </Button>

              {imagePreviews.length > 0 && (
                <Box mt={4}>
                  <Text fontSize="sm" color="gray.600" mb={2}>
                    {imagePreviews.length} image(s) selected
                  </Text>
                  <Flex wrap="wrap" gap={2}>
                    {imagePreviews.map((preview, index) => (
                      <Box key={index} position="relative">
                        <Image
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          boxSize="80px"
                          objectFit="cover"
                          borderRadius="md"
                        />
                        <IconButton
                          aria-label="Remove image"
                          size="xs"
                          position="absolute"
                          top={-2}
                          right={-2}
                          colorScheme="red"
                          borderRadius="full"
                          onClick={() => removeImage(index)}
                        >
                          <CloseIcon />
                        </IconButton>
                      </Box>
                    ))}
                  </Flex>
                </Box>
              )}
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
            {/* Submit Button */}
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
  );
};

export default ProductForm;
