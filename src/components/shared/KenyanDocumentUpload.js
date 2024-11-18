import { useState } from 'react';
import { useUserProfile } from '../../contexts/UserProfileContext';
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
  Progress,
  Badge,
  Tooltip,
  SimpleGrid,
  List,
  ListItem,
  ListIcon,
  Divider,
  useToast,
  useColorModeValue,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
} from '@chakra-ui/react';
import {
  FiUpload,
  FiFile,
  FiCheck,
  FiX,
  FiAlertTriangle,
  FiInfo,
  FiDownload,
  FiEye,
} from 'react-icons/fi';

const documentTypes = {
  academic: {
    kcpeResults: {
      name: 'KCPE Certificate',
      required: true,
      format: ['PDF', 'JPG', 'PNG'],
      maxSize: 5, // MB
      description: 'Upload your KCPE certificate showing your results',
    },
    kcseResults: {
      name: 'KCSE Certificate',
      required: true,
      format: ['PDF', 'JPG', 'PNG'],
      maxSize: 5,
      description: 'Upload your KCSE certificate with complete results',
    },
    universityTranscript: {
      name: 'University Transcript',
      required: false,
      format: ['PDF'],
      maxSize: 10,
      description: 'Current university academic transcript (if applicable)',
    },
  },
  personal: {
    birthCertificate: {
      name: 'Birth Certificate',
      required: true,
      format: ['PDF', 'JPG', 'PNG'],
      maxSize: 5,
      description: 'Clear copy of your birth certificate',
    },
    nationalId: {
      name: 'National ID',
      required: true,
      format: ['PDF', 'JPG', 'PNG'],
      maxSize: 5,
      description: 'Front and back of your National ID card',
    },
    passport: {
      name: 'Passport Photo',
      required: true,
      format: ['JPG', 'PNG'],
      maxSize: 2,
      description: 'Recent passport-sized photograph',
    },
  },
  financial: {
    parentPayslips: {
      name: 'Parent/Guardian Payslips',
      required: true,
      format: ['PDF'],
      maxSize: 5,
      description: 'Last 3 months of payslips for parents/guardians',
    },
    bankStatements: {
      name: 'Bank Statements',
      required: true,
      format: ['PDF'],
      maxSize: 10,
      description: 'Last 6 months of family bank statements',
    },
    taxReturns: {
      name: 'Tax Returns',
      required: false,
      format: ['PDF'],
      maxSize: 10,
      description: 'Latest KRA tax returns (if applicable)',
    },
  },
  additional: {
    recommendationLetter: {
      name: 'Recommendation Letter',
      required: false,
      format: ['PDF'],
      maxSize: 5,
      description: 'Letter from school/institution',
    },
    affidavit: {
      name: 'Affidavit',
      required: false,
      format: ['PDF'],
      maxSize: 5,
      description: 'Sworn affidavit for special circumstances',
    },
  },
};

const KenyanDocumentUpload = () => {
  const { uploadDocument, profile } = useUserProfile();
  const [uploadProgress, setUploadProgress] = useState({});
  const toast = useToast();

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const highlightColor = useColorModeValue('blue.50', 'blue.900');

  const handleUpload = async (docType, category, file) => {
    if (!file) return;

    // Validate file format
    const fileExt = file.name.split('.').pop().toLowerCase();
    if (!documentTypes[category][docType].format.map(f => f.toLowerCase()).includes(fileExt)) {
      toast({
        title: 'Invalid file format',
        description: `Please upload a ${documentTypes[category][docType].format.join(' or ')} file`,
        status: 'error',
        duration: 5000,
      });
      return;
    }

    // Validate file size
    const fileSize = file.size / (1024 * 1024); // Convert to MB
    if (fileSize > documentTypes[category][docType].maxSize) {
      toast({
        title: 'File too large',
        description: `File size should be less than ${documentTypes[category][docType].maxSize}MB`,
        status: 'error',
        duration: 5000,
      });
      return;
    }

    try {
      setUploadProgress(prev => ({ ...prev, [`${category}.${docType}`]: 0 }));
      
      await uploadDocument(docType, file, (progress) => {
        setUploadProgress(prev => ({ ...prev, [`${category}.${docType}`]: progress }));
      });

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
      setUploadProgress(prev => ({ ...prev, [`${category}.${docType}`]: 0 }));
    }
  };

  const renderDocumentSection = (category, title) => (
    <Card bg={bgColor} borderColor={borderColor}>
      <CardBody>
        <VStack align="stretch" spacing={4}>
          <Heading size="md">{title}</Heading>
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
            {Object.entries(documentTypes[category]).map(([docType, details]) => (
              <Box
                key={docType}
                p={4}
                borderWidth="1px"
                borderRadius="md"
                borderColor={borderColor}
              >
                <VStack align="stretch" spacing={3}>
                  <HStack justify="space-between">
                    <Text fontWeight="medium">{details.name}</Text>
                    {details.required && (
                      <Badge colorScheme="red">Required</Badge>
                    )}
                  </HStack>
                  
                  <Text fontSize="sm" color="gray.600">
                    {details.description}
                  </Text>

                  <HStack>
                    <input
                      type="file"
                      id={`file-${docType}`}
                      style={{ display: 'none' }}
                      accept={details.format.map(f => `.${f.toLowerCase()}`).join(',')}
                      onChange={(e) => handleUpload(docType, category, e.target.files[0])}
                    />
                    <Button
                      as="label"
                      htmlFor={`file-${docType}`}
                      leftIcon={<FiUpload />}
                      size="sm"
                      colorScheme="blue"
                      cursor="pointer"
                    >
                      Upload
                    </Button>
                    {profile?.documents?.[docType] && (
                      <>
                        <Button
                          size="sm"
                          leftIcon={<FiEye />}
                          onClick={() => window.open(profile.documents[docType])}
                        >
                          View
                        </Button>
                        <Badge colorScheme="green">
                          <Icon as={FiCheck} mr={1} />
                          Uploaded
                        </Badge>
                      </>
                    )}
                  </HStack>

                  {uploadProgress[`${category}.${docType}`] > 0 && (
                    <Progress
                      value={uploadProgress[`${category}.${docType}`]}
                      size="sm"
                      colorScheme="blue"
                    />
                  )}

                  <Text fontSize="xs" color="gray.500">
                    Accepted formats: {details.format.join(', ')} (Max: {details.maxSize}MB)
                  </Text>
                </VStack>
              </Box>
            ))}
          </SimpleGrid>
        </VStack>
      </CardBody>
    </Card>
  );

  return (
    <VStack spacing={6} w="100%">
      <Alert status="info" borderRadius="md">
        <AlertIcon />
        <Box>
          <AlertTitle>Document Guidelines</AlertTitle>
          <AlertDescription>
            Please ensure all documents are:
            <List spacing={1} mt={2}>
              <ListItem>
                <ListIcon as={FiInfo} />
                Clear and legible
              </ListItem>
              <ListItem>
                <ListIcon as={FiInfo} />
                Official copies or certified where required
              </ListItem>
              <ListItem>
                <ListIcon as={FiInfo} />
                In the specified format and size
              </ListItem>
            </List>
          </AlertDescription>
        </Box>
      </Alert>

      {renderDocumentSection('academic', 'Academic Documents')}
      {renderDocumentSection('personal', 'Personal Documents')}
      {renderDocumentSection('financial', 'Financial Documents')}
      {renderDocumentSection('additional', 'Additional Documents')}
    </VStack>
  );
};

export default KenyanDocumentUpload; 