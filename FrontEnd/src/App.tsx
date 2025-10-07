import { useState } from "react";
import { ChakraProvider } from "@chakra-ui/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Grid, GridItem, Button, HStack } from "@chakra-ui/react";
import NavBar from "./components/ui/NavBar";
import ProductGrid from "./components/ProductGrid";
import ProductForm from "./components/ProductForm";
import { AuthProvider } from "./components/context/AuthContext";
import MyProducts from "./components/MyProducts";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: (failureCount, error: any) => {
        if (
          error?.response?.status === 401 ||
          error?.response?.status === 403
        ) {
          return false;
        }
        return failureCount < 3;
      },
    },
  },
});

type ViewMode = "products" | "myProducts";

function App() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("products");

  const handleCloseForm = () => {
    setIsFormOpen(false);
  };

  const handleOpenForm = () => {
    setIsFormOpen(true);
  };

  return (
    <ChakraProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Grid
            templateAreas={{
              base: `"nav" "main"`,
              lg: `"nav nav" "main main"`,
            }}
            templateColumns={{
              base: "1fr",
              lg: "1fr",
            }}
            minH="100vh"
          >
            <GridItem area="nav">
              <NavBar
                onAddProductClick={handleOpenForm}
                onMyProductsClick={() => setViewMode("myProducts")}
              />
            </GridItem>

            <GridItem area="main" p={4}>
              {/* Add navigation buttons */}
              <HStack mb={4} spacing={2}>
                <Button
                  size="sm"
                  colorScheme={viewMode === "products" ? "blue" : "gray"}
                  onClick={() => setViewMode("products")}
                >
                  All Products
                </Button>
                <Button
                  size="sm"
                  colorScheme={viewMode === "myProducts" ? "blue" : "gray"}
                  onClick={() => setViewMode("myProducts")}
                >
                  My Products
                </Button>
              </HStack>

              {viewMode === "products" ? (
                <ProductGrid selectedCollection={null} />
              ) : (
                <MyProducts />
              )}
            </GridItem>
          </Grid>

          {isFormOpen && <ProductForm onClose={handleCloseForm} />}
        </AuthProvider>
      </QueryClientProvider>
    </ChakraProvider>
  );
}

export default App;
