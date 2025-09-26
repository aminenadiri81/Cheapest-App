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
    <Box 
      height="calc(100vh - 120px)" 
      overflowY="auto" 
      overflowX="hidden" 
      w="100%"
      css={{
        "&::-webkit-scrollbar": {
          width: "6px",
        },
        "&::-webkit-scrollbar-track": {
          background: "#f1f1f1",
          borderRadius: "3px",
        },
        "&::-webkit-scrollbar-thumb": {
          background: "#c1c1c1",
          borderRadius: "3px",
        },
        "&::-webkit-scrollbar-thumb:hover": {
          background: "#a8a8a8",
        },
      }}
    >
      <VStack p={4} align="stretch" w="100%" spacing={2}>
        {data?.map((collection) => (
          <Box
            key={collection.id}
            p={3}
            borderWidth={1}
            borderRadius="md"
            cursor="pointer"
            transition="all 0.2s"
            _hover={{ 
              bg: "gray.50",
              transform: "translateX(2px)",
              borderColor: "blue.200"
            }}
            bg={collection.id === selectedCollection?.id ? "blue.50" : "white"}
            borderColor={collection.id === selectedCollection?.id ? "blue.200" : "gray.200"}
            boxShadow={collection.id === selectedCollection?.id ? "sm" : "none"}
          >
            <Button
              fontWeight={
                collection.id === selectedCollection?.id ? "bold" : "normal"
              }
              onClick={() => onSelectCollection(collection)}
              variant={"ghost"}
              w="100%"
              justifyContent="flex-start"
              colorScheme={collection.id === selectedCollection?.id ? "blue" : "gray"}
              color={collection.id === selectedCollection?.id ? "blue.700" : "gray.700"}
              _hover={{
                bg: "transparent",
                color: collection.id === selectedCollection?.id ? "blue.800" : "gray.800"
              }}
            >
              <Text fontSize="sm">{collection.title}</Text>
            </Button>
          </Box>
        ))}
      </VStack>
    </Box>
  );
};

export default CollectionList;
