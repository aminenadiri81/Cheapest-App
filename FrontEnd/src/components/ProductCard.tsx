import { Card, Image, Text } from "@chakra-ui/react";
import type { FetchProducts } from "./Hooks/useProducts";

interface Props {
  product: FetchProducts;
}

const ProductCard = ({ product }: Props) => {
  const imageUrl =
    product.images && product.images.length > 0
      ? product.images[0].image
      : "https://picsum.photos/300/200?grayscale";

  return (
    <Card>
      <Image src={imageUrl} alt={product.title} />
      <Card>
        <Card>{product.title}</Card>
        <Text>${product.price}</Text>
      </Card>
    </Card>
  );
};

export default ProductCard;
