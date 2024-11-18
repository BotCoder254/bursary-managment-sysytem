import { useState, useEffect } from 'react';
import { useUserProfile } from '../../contexts/UserProfileContext';
import { storage } from '../../firebase/config';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Card,
  CardBody,
  Button,
  Icon,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  Progress,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useDisclosure,
  useColorModeValue,
  Tooltip,
} from '@chakra-ui/react';
import {
  FiUpload,
  FiDownload,
  FiTrash2,
  FiEye,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiAlertTriangle,
} from 'react-icons/fi';

const DocumentManagement = () => {
  const { profile, uploadDocument, deleteDocument } = useUserProfile();
  const [documents, setDocuments] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [uploadProgress, setUploadProgress] = useState({});
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  useEffect(() => {
    if (profile?.documents) {
      const formattedDocs = Object.entries(profile.documents).map(([key, url]) => ({
        id: key,
        name: key.replace(/([A-Z])/g, ' $1').trim(),
        url,
        status: url ? 'verified' : 'missing',
        uploadDate: profile.documentDates?.[key] || null,
        expiryDate: profile.documentExpiry?.[key] || null,
      }));
      setDocuments(formattedDocs);
    }
  }, [profile]);

  const handleUpload = async (docId, file) => {
    if (!file) return;

    try {
      setUploadProgress(prev => ({ ...prev, [docId]: 0 }));
      
      // Start upload
      const url = await uploadDocument(docId, file, (progress) => {
        setUploadProgress(prev => ({ ...prev, [docId]: progress }));
      });

      // Update local state
      setDocuments(prev => prev.map(doc => 
        doc.id === docId ? {
          ...doc,
          url,
          status: 'pending',
          uploadDate: new Date().toISOString()
        } : doc
      ));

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
      setUploadProgress(prev => ({ ...prev, [docId]: 0 }));
    }
  };

  const handleDelete = async (docId) => {
    try {
      await deleteDocument(docId);
      setDocuments(prev => prev.map(doc => 
        doc.id === docId ? {
          ...doc,
          url: null,
          status: 'missing',
          uploadDate: null
        } : doc
      ));

      toast({
        title: 'Document deleted successfully',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Delete failed',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      verified: { icon: FiCheckCircle, color: 'green', text: 'Verified' },
      pending: { icon: FiClock, color: 'yellow', text: 'Pending Verification' },
      rejected: { icon: FiXCircle, color: 'red', text: 'Rejected' },
      missing: { icon: FiAlertTriangle, color: 'orange', text: 'Missing' },
      expired: { icon: FiAlertTriangle, color: 'red', text: 'Expired' },
    };
    return configs[status];
  };

  const isDocumentExpired = (expiryDate) => {
    if (!expiryDate) return false;
    return new Date(expiryDate) < new Date();
  };

  return (
    <VStack spacing={6} w="100%">
      <Card bg={bgColor} borderColor={borderColor} w="100%">
        <CardBody>
          <VStack spacing={6} align="stretch">
            <HStack justify="space-between">
              <Heading size="md">Document Management</Heading>
              <Button
                leftIcon={<FiUpload />}
                colorScheme="blue"
                onClick={() => {/* Handle bulk upload */}}
              >
                Bulk Upload
              </Button>
            </HStack>

            <Table variant="simple">
              <Thead>
                <Tr>
                  <Th>Document Type</Th>
                  <Th>Status</Th>
                  <Th>Upload Date</Th>
                  <Th>Expiry Date</Th>
                  <Th>Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {documents.map((doc) => (
                  <Tr key={doc.id}>
                    <Td>{doc.name}</Td>
                    <Td>
                      <Badge
                        colorScheme={getStatusConfig(doc.status).color}
                        display="flex"
                        alignItems="center"
                        width="fit-content"
                      >
                        <Icon as={getStatusConfig(doc.status).icon} mr={2} />
                        {getStatusConfig(doc.status).text}
                      </Badge>
                      {uploadProgress[doc.id] > 0 && (
                        <Progress
                          value={uploadProgress[doc.id]}
                          size="xs"
                          colorScheme="blue"
                          mt={2}
                        />
                      )}
                    </Td>
                    <Td>{doc.uploadDate ? new Date(doc.uploadDate).toLocaleDateString() : '-'}</Td>
                    <Td>
                      {doc.expiryDate ? (
                        <Text color={isDocumentExpired(doc.expiryDate) ? 'red.500' : 'inherit'}>
                          {new Date(doc.expiryDate).toLocaleDateString()}
                        </Text>
                      ) : '-'}
                    </Td>
                    <Td>
                      <HStack spacing={2}>
                        <input
                          type="file"
                          id={`file-${doc.id}`}
                          style={{ display: 'none' }}
                          onChange={(e) => handleUpload(doc.id, e.target.files[0])}
                        />
                        <Button
                          as="label"
                          htmlFor={`file-${doc.id}`}
                          size="sm"
                          leftIcon={<FiUpload />}
                          cursor="pointer"
                        >
                          Upload
                        </Button>
                        {doc.url && (
                          <>
                            <Tooltip label="View Document">
                              <Button
                                size="sm"
                                leftIcon={<FiEye />}
                                onClick={() => {
                                  setSelectedDoc(doc);
                                  onOpen();
                                }}
                              >
                                View
                              </Button>
                            </Tooltip>
                            <Tooltip label="Delete Document">
                              <Button
                                size="sm"
                                leftIcon={<FiTrash2 />}
                                colorScheme="red"
                                variant="ghost"
                                onClick={() => handleDelete(doc.id)}
                              >
                                Delete
                              </Button>
                            </Tooltip>
                          </>
                        )}
                      </HStack>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </VStack>
        </CardBody>
      </Card>

      {/* Document Preview Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="4xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{selectedDoc?.name}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <iframe
              src={selectedDoc?.url}
              width="100%"
              height="600px"
              title={selectedDoc?.name}
            />
          </ModalBody>
          <ModalFooter>
            <Button
              leftIcon={<FiDownload />}
              onClick={() => window.open(selectedDoc?.url)}
              mr={3}
            >
              Download
            </Button>
            <Button onClick={onClose}>Close</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </VStack>
  );
};

export default DocumentManagement; 