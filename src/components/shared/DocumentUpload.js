import { useState } from 'react';
import { storage } from '../../firebase/config';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  Progress,
  Icon,
  useToast,
  Badge,
} from '@chakra-ui/react';
import { FiUpload, FiFile, FiCheck, FiX } from 'react-icons/fi';

const DocumentUpload = ({ userId, documentType, onUploadComplete }) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const toast = useToast();

  const handleUpload = async (file) => {
    if (!file) return;

    setUploading(true);
    const storageRef = ref(storage, `documents/${userId}/${documentType}/${file.name}`);

    try {
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      
      onUploadComplete(url);
      
      toast({
        title: 'Document uploaded successfully',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Upload failed',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <Box>
      <input
        type="file"
        id={`file-${documentType}`}
        style={{ display: 'none' }}
        onChange={(e) => handleUpload(e.target.files[0])}
      />
      <VStack spacing={2} align="stretch">
        <HStack>
          <Button
            as="label"
            htmlFor={`file-${documentType}`}
            leftIcon={<FiUpload />}
            isLoading={uploading}
            cursor="pointer"
          >
            Upload {documentType}
          </Button>
          {progress > 0 && (
            <Badge colorScheme="green">
              <Icon as={FiCheck} mr={1} />
              {progress}%
            </Badge>
          )}
        </HStack>
        {uploading && (
          <Progress
            value={progress}
            size="sm"
            colorScheme="blue"
            hasStripe
            isAnimated
          />
        )}
      </VStack>
    </Box>
  );
};

export default DocumentUpload; 