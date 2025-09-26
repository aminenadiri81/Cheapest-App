import { SimpleGrid, Box, Center, Button } from "@chakra-ui/react";
import ProductCard from "./ProductCard";
import ProductCardSkeleton from "./ProductCardSkeleton";
import ProductCardCointainer from "./ProductCardCointainer";
import ProductDetails from "./ProductDetails";
import useProducts from "./Hooks/useProducts";
import useProduct from "./Hooks/useProduct";
import { useState, useEffect } from "react";

interface Props {
  selectedCollection: number | null;
}

function ProductGrid({ selectedCollection }: Props) {
  const pageSize = 12;
  const [page, setPage] = useState(1);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null
  );

  const { data, error, isLoading } = useProducts({
    page,
    pageSize,
    selectedCollection,
  });

  const { data: productDetails, isLoading: isDetailsLoading } =
    useProduct(selectedProductId);

  useEffect(() => {
    if (!isLoading) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [page, isLoading]);

  if (error) return <p>Error: {error.message}</p>;
  const skeletons = Array.from({ length: pageSize }, (_, i) => i + 1);

  if (selectedProductId) {
    return (
      <Center minH="80vh" w="100%">
        <Box w={{ base: "100%", md: "600px" }}>
          <Button mb={4} onClick={() => setSelectedProductId(null)}>
            Back to products
          </Button>
          <ProductDetails
            product={productDetails}
            isLoading={isDetailsLoading}
          />
        </Box>
      </Center>
    );
  }

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      w="100%"
      p={6}
    >
      <SimpleGrid
        columns={{ base: 1, md: 2, lg: 3 }}
        gap={{ base: 4, md: 6, lg: 8 }}
        w="100%"
        p={6}
      >
        {isLoading
          ? skeletons.map((skeleton) => (
              <ProductCardCointainer key={skeleton}>
                <ProductCardSkeleton />
              </ProductCardCointainer>
            ))
          : data?.results?.map((product) => (
              <ProductCardCointainer key={product.id}>
                <ProductCard
                  product={product}
                  onTitleClick={setSelectedProductId}
                />
              </ProductCardCointainer>
            ))}
      </SimpleGrid>
      <Box mt={4}>
        <button
          disabled={page === 1 || isLoading}
          onClick={() => setPage(page - 1)}
        >
          Previous
        </button>
        <span style={{ margin: "0 8px" }}>Page {page}</span>
        <button
          disabled={!data?.next || isLoading || data?.results?.length === 0}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </Box>
    </Box>
  );
}

export default ProductGrid;
