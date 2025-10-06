import { Grid, GridItem } from "@chakra-ui/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider as ChakraProvider } from "./components/ui/provider";
import { useState } from "react";
import NavBar from "./components/ui/NavBar";
import ProductGrid from "./components/ProductGrid.tsx";
import CollectionList from "./components/CollectionList.tsx";
import ProductForm from "./components/ProductForm.tsx";
import { AuthProvider } from "./components/context/AuthContext";
import type { FetchCollection } from "./components/Hooks/useCollections";

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (renamed from cacheTime)
      retry: (failureCount, error: any) => {
        // Don't retry on 401/403 errors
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

function App() {
  const [selectedCollection, setSelectedCollection] =
    useState<FetchCollection | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <ChakraProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Grid
            templateAreas={{
              base: `"nav" "main"`,
              lg: `"nav nav" "aside main"`,
            }}
            templateColumns={{
              base: "1fr",
              lg: "250px 1fr",
            }}
            minH="100vh"
          >
            <GridItem area={"nav"}>
              <NavBar onAddProductClick={() => setIsFormOpen(true)} />
            </GridItem>
            <GridItem area={"aside"}>
              <CollectionList
                selectedCollection={selectedCollection}
                onSelectCollection={(collection) =>
                  setSelectedCollection(collection)
                }
              />
            </GridItem>
            <GridItem area={"main"} minHeight={"100vh"}>
              {isFormOpen ? (
                <ProductForm onClose={() => setIsFormOpen(false)} />
              ) : (
                <ProductGrid
                  selectedCollection={selectedCollection?.id ?? null}
                />
              )}
            </GridItem>
          </Grid>
        </AuthProvider>
      </QueryClientProvider>
    </ChakraProvider>
  );
}

export default App;
