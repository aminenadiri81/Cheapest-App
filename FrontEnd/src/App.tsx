import { Grid, GridItem } from "@chakra-ui/react";
import NavBar from "./components/ui/NavBar";
import ProductGrid from "./components/ProductGrid.tsx";
import CollectionList from "./components/CollectionList.tsx";
import { useState } from "react";
import type { FetchCollection } from "./components/Hooks/useCollections";
import ProductForm from "./components/ProductForm.tsx";

function App() {
  const [selectedCollection, setSelectedCollection] =
    useState<FetchCollection | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  return (
    <Grid
      templateAreas={{
        base: `"nav" "main"`,
        lg: `"nav nav" "aside main"`,
      }}
      templateColumns={{
        base: "1fr",
        lg: "250px 1fr", // Define column widths - aside gets 250px, main gets remaining space
      }}
      minH="100vh"
    >
      <GridItem area={"nav"}>
        <NavBar onAddProductClick={() => setIsFormOpen(true)} />
      </GridItem>
      <GridItem area={"aside"}>
        <CollectionList
          selectedCollection={selectedCollection}
          onSelectCollection={(collection) => setSelectedCollection(collection)}
        />
      </GridItem>
      <GridItem area={"main"} minHeight={"100vh"}>
        {isFormOpen ? (
          <ProductForm onClose={() => setIsFormOpen(false)} />
        ) : (
          <ProductGrid selectedCollection={selectedCollection?.id ?? null} />
        )}
      </GridItem>
    </Grid>
  );
}

export default App;
