import { Card, SkeletonText, Skeleton } from "@chakra-ui/react";
const ProductCardSkeleton = () => {
  return (
    <Card>
      <Skeleton height={200} />
      <Card p={4}>
        <SkeletonText noOfLines={2} gap={4} />
      </Card>
    </Card>
  );
};

export default ProductCardSkeleton;
