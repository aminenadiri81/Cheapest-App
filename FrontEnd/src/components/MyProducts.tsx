import {
  Box,
  Button,
  Grid,
  Heading,
  Image,
  Text,
  VStack,
  HStack,
  Badge,
  Spinner,
  Alert,
  AlertIcon,
  Card,
  CardBody,
  CardFooter,
} from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api";
import { useAuth } from "./context/AuthContext";

export default function MyProducts() {
  const { isAuthenticated, user } = useAuth();

  const {
    data: products,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["myProducts"],
    queryFn: async () => {
      try {
        // Try the /products/me/ endpoint first
        return await api.getMyProducts();
      } catch (err: any) {
        // If it fails, try filtering by user ID
        if (user?.id) {
          return await api.getUserProducts(user.id);
        }
        throw err;
      }
    },
    enabled: isAuthenticated && !!user,
    retry: 1,
  });

  if (!isAuthenticated) {
    return (
      <Alert status="warning">
        <AlertIcon />
        Please sign in to view your products
      </Alert>
    );
  }

  if (isLoading) {
    return (
      <Box textAlign="center" py={10}>
        <Spinner size="xl" />
        <Text mt={4}>Loading your products...</Text>
      </Box>
    );
  }

  if (error) {
    console.error("Error loading products:", error);
    return (
      <Alert status="error">
        <AlertIcon />
        <VStack align="start" spacing={2}>
          <Text>Failed to load products. Please try again.</Text>
          <Button size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </VStack>
      </Alert>
    );
  }

  if (!products || products.length === 0) {
    return (
      <Box textAlign="center" py={10}>
        <Heading size="md" mb={2}>
          No products yet
        </Heading>
        <Text color="gray.500">Start adding products to see them here</Text>
      </Box>
    );
  }

  return (
    <Box>
      <Heading size="lg" mb={6}>
        My Products ({products.length})
      </Heading>

      <Grid
        templateColumns={{
          base: "1fr",
          md: "repeat(2, 1fr)",
          lg: "repeat(3, 1fr)",
        }}
        gap={6}
      >
        {products.map((product) => (
          <Card key={product.id}>
            {product.image && (
              <Image
                src={product.image}
                alt={product.name}
                height="200px"
                objectFit="cover"
              />
            )}
            <CardBody>
              <VStack align="stretch" spacing={3}>
                <Heading size="md">{product.name}</Heading>

                {product.description && (
                  <Text fontSize="sm" color="gray.600" noOfLines={2}>
                    {product.description}
                  </Text>
                )}

                <HStack justify="space-between">
                  <Badge colorScheme="green" fontSize="lg" px={2} py={1}>
                    €{product.price.toFixed(2)}
                  </Badge>
                  <Text fontSize="xs" color="gray.500">
                    {new Date(product.created_at).toLocaleDateString()}
                  </Text>
                </HStack>
              </VStack>
            </CardBody>

            <CardFooter>
              <HStack spacing={2} width="full">
                <Button size="sm" colorScheme="blue" flex={1}>
                  Edit
                </Button>
                <Button size="sm" colorScheme="red" variant="outline" flex={1}>
                  Delete
                </Button>
              </HStack>
            </CardFooter>
          </Card>
        ))}
      </Grid>
    </Box>
  );
}
