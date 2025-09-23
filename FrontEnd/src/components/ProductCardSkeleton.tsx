import { Box, SkeletonText, Skeleton } from "@chakra-ui/react";

const ProductCardSkeleton = () => {
  return (
    <Box
      borderWidth="1px"
      borderRadius="lg"
      overflow="hidden"
      p={4}
      boxShadow="md"
    >
      <Skeleton height="200px" mb={4} />
      <Box p={4}>
        <SkeletonText noOfLines={2} spacing="4" />
      </Box>
    </Box>
  );
};

export default ProductCardSkeleton;
