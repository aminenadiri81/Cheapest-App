import React, { useRef } from "react";
import { Box, Image, IconButton, Button, Text } from "@chakra-ui/react";
import { CloseIcon, AddIcon } from "@chakra-ui/icons";

interface ImageUploadProps {
  images: File[];
  previews: string[];
  onRemove: (index: number) => void;
  onFilesAdded: (files: File[]) => void;
  maxSizeMB?: number;
}

const ImageUpload: React.FC<ImageUploadProps> = ({
  images,
  previews,
  onRemove,
  onFilesAdded,
  maxSizeMB = 5,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArr = Array.from(e.target.files);
      const validFiles = filesArr.filter(
        (file) => file.size <= maxSizeMB * 1024 * 1024
      );
      onFilesAdded(validFiles);
    }
  };

  return (
    <Box>
      <input
        type="file"
        accept="image/*"
        multiple
        style={{ display: "none" }}
        ref={fileInputRef}
        onChange={handleFileChange}
      />
      <Button
        onClick={() => fileInputRef.current?.click()}
        variant="outline"
        w="full"
        leftIcon={<AddIcon />}
        mb={2}
      >
        Add Images (Max {maxSizeMB}MB each)
      </Button>
      {images.length > 0 && (
        <Box mt={2}>
          <Text fontSize="sm" color="gray.600" mb={2}>
            {images.length} image(s) selected
          </Text>
          <Box 
            maxH="150px" 
            overflowY="auto"
            border="1px solid"
            borderColor="gray.200"
            borderRadius="md"
            p={2}
          >
            <Box 
              display="grid" 
              gridTemplateColumns="repeat(auto-fill, 84px)" 
              gap={2}
              justifyContent="start"
            >
              {images.map((file, index) => (
                <Box key={file.name + index} position="relative">
                  <Image
                    src={previews[index]}
                    alt={`Preview ${index + 1}`}
                    boxSize="80px"
                    objectFit="cover"
                    borderRadius="md"
                  />
                  <IconButton
                    aria-label="Remove image"
                    size="xs"
                    position="absolute"
                    top={-2}
                    right={-2}
                    colorScheme="red"
                    borderRadius="full"
                    onClick={() => onRemove(index)}
                    icon={<CloseIcon />}
                  />
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default ImageUpload;
