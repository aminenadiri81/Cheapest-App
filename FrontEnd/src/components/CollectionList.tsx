import { Box, Button, Text, VStack } from "@chakra-ui/react";
import useCollections, { type FetchCollection } from "./Hooks/useCollections";

interface Props {
  onSelectCollection: (collectionId: FetchCollection) => void;
  selectedCollection: FetchCollection | null;
}

const CollectionList = ({ selectedCollection, onSelectCollection }: Props) => {
  const { data, error, isLoading } = useCollections();

  if (isLoading) return <p>Loading products...</p>;
  if (error) return <p>Error: {error.message}</p>;
  return (
    <VStack p={2} align="stretch" w="100%">
      {data?.map((collection) => (
        <Box
          key={collection.id}
          p={3}
          borderWidth={1}
          borderRadius="md"
          cursor="pointer"
          _hover={{ bg: "gray.50" }}
        >
          <Button
            fontWeight={
              collection.id === selectedCollection?.id ? "bold" : "normal"
            }
            onClick={() => onSelectCollection(collection)}
            variant={"ghost"}
            w="100%"
            justifyContent="flex-start"
          >
            <Text>{collection.title}</Text>
          </Button>
        </Box>
      ))}
    </VStack>
  );
};

export default CollectionList;
