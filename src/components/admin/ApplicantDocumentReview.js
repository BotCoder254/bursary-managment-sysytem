import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../firebase/config';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import {
  Container,
  VStack,
  HStack,
  Heading,
  Text,
  Card,
  CardBody,
  SimpleGrid,
  Button,
  Icon,
  Box,
  Badge,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Progress,
  useToast,
  useColorModeValue,
  Divider,
  List,
  ListItem,
  ListIcon,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useDisclosure,
  Textarea,
  Select,
  FormControl,
  FormLabel,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Tooltip,
} from '@chakra-ui/react';
import {
  FiFileText,
  FiCheckCircle,
  FiXCircle,
  FiAlertTriangle,
  FiEye,
  FiDownload,
  FiMessageSquare,
  FiUser,
  FiDollarSign,
  FiBook,
  FiAward,
  FiInfo,
} from 'react-icons/fi';

const ApplicantDocumentReview = ({ applicantId }) => {
  const [applicant, setApplicant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [selectedDocument, setSelectedDocument] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const highlightColor = useColorModeValue('blue.50', 'blue.900');

  const documentTypes = {
    academic: {
      kcpeResults: {
        name: 'KCPE Certificate',
        required: true,
        verificationPoints: ['Check authenticity', 'Verify grades', 'Confirm year'],
      },
      kcseResults: {
        name: 'KCSE Certificate',
        required: true,
        verificationPoints: ['Check authenticity', 'Verify grades', 'Confirm year'],
      },
      universityTranscript: {
        name: 'University Transcript',
        required: true,
        verificationPoints: ['Check GPA', 'Verify course units', 'Confirm semester'],
      },
    },
    personal: {
      birthCertificate: {
        name: 'Birth Certificate',
        required: true,
        verificationPoints: ['Check authenticity', 'Verify details', 'Confirm registration'],
      },
      nationalId: {
        name: 'National ID',
        required: true,
        verificationPoints: ['Check validity', 'Verify number', 'Confirm photo'],
      },
    },
    financial: {
      payslips: {
        name: 'Parent/Guardian Payslips',
        required: true,
        verificationPoints: ['Verify income', 'Check consistency', 'Confirm employer'],
      },
      bankStatements: {
        name: 'Bank Statements',
        required: true,
        verificationPoints: ['Check transactions', 'Verify balance', 'Confirm period'],
      },
      taxReturns: {
        name: 'Tax Returns',
        required: false,
        verificationPoints: ['Verify income', 'Check compliance', 'Confirm year'],
      },
    },
  };

  useEffect(() => {
    fetchApplicantData();
  }, [applicantId]);

  const fetchApplicantData = async () => {
    try {
      const docRef = doc(db, 'users', applicantId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setApplicant(docSnap.data());
      }
    } catch (error) {
      console.error('Error fetching applicant data:', error);
      toast({
        title: 'Error loading applicant data',
        status: 'error',
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerification = async (documentType, status, feedback = '') => {
    try {
      const docRef = doc(db, 'users', applicantId);
      await updateDoc(docRef, {
        [`documents.${documentType}.status`]: status,
        [`documents.${documentType}.feedback`]: feedback,
        [`documents.${documentType}.verifiedAt`]: new Date().toISOString(),
      });

      toast({
        title: 'Document verification updated',
        status: 'success',
        duration: 3000,
      });

      // Refresh applicant data
      fetchApplicantData();
    } catch (error) {
      toast({
        title: 'Error updating verification',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
  };

  const getVerificationStatus = (document) => {
    if (!document) return 'pending';
    return document.status || 'pending';
  };

  const getStatusConfig = (status) => {
    const configs = {
      verified: { icon: FiCheckCircle, color: 'green', text: 'Verified' },
      rejected: { icon: FiXCircle, color: 'red', text: 'Rejected' },
      pending: { icon: FiAlertTriangle, color: 'yellow', text: 'Pending' },
    };
    return configs[status] || configs.pending;
  };

  const calculateCompletionRate = (section) => {
    if (!applicant?.documents) return 0;
    const documents = Object.keys(documentTypes[section]);
    const verified = documents.filter(doc => 
      getVerificationStatus(applicant.documents[doc]) === 'verified'
    ).length;
    return (verified / documents.length) * 100;
  };

  const renderDocumentSection = (section, title) => (
    <Card bg={bgColor} borderColor={borderColor}>
      <CardBody>
        <VStack align="stretch" spacing={4}>
          <HStack justify="space-between">
            <Heading size="md">{title}</Heading>
            <Badge colorScheme={calculateCompletionRate(section) === 100 ? 'green' : 'yellow'}>
              {Math.round(calculateCompletionRate(section))}% Verified
            </Badge>
          </HStack>

          <Table variant="simple">
            <Thead>
              <Tr>
                <Th>Document</Th>
                <Th>Status</Th>
                <Th>Last Updated</Th>
                <Th>Actions</Th>
              </Tr>
            </Thead>
            <Tbody>
              {Object.entries(documentTypes[section]).map(([docType, details]) => {
                const document = applicant?.documents?.[docType];
                const status = getVerificationStatus(document);
                const statusConfig = getStatusConfig(status);

                return (
                  <Tr key={docType}>
                    <Td>
                      <HStack>
                        <Icon as={FiFileText} />
                        <VStack align="start" spacing={0}>
                          <Text fontWeight="medium">{details.name}</Text>
                          {details.required && (
                            <Badge colorScheme="red" fontSize="xs">Required</Badge>
                          )}
                        </VStack>
                      </HStack>
                    </Td>
                    <Td>
                      <Badge colorScheme={statusConfig.color}>
                        <Icon as={statusConfig.icon} mr={2} />
                        {statusConfig.text}
                      </Badge>
                    </Td>
                    <Td>
                      {document?.verifiedAt ? 
                        new Date(document.verifiedAt).toLocaleDateString() : 
                        'Not verified'
                      }
                    </Td>
                    <Td>
                      <HStack spacing={2}>
                        {document?.url && (
                          <>
                            <Button
                              size="sm"
                              leftIcon={<FiEye />}
                              onClick={() => {
                                setSelectedDocument({
                                  ...document,
                                  type: docType,
                                  name: details.name,
                                  verificationPoints: details.verificationPoints,
                                });
                                onOpen();
                              }}
                            >
                              Review
                            </Button>
                            <Button
                              size="sm"
                              leftIcon={<FiDownload />}
                              onClick={() => window.open(document.url)}
                            >
                              Download
                            </Button>
                          </>
                        )}
                      </HStack>
                    </Td>
                  </Tr>
                );
              })}
            </Tbody>
          </Table>
        </VStack>
      </CardBody>
    </Card>
  );

  return (
    <VStack spacing={6} w="100%">
      {/* Document Sections */}
      {renderDocumentSection('academic', 'Academic Documents')}
      {renderDocumentSection('personal', 'Personal Documents')}
      {renderDocumentSection('financial', 'Financial Documents')}

      {/* Document Review Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{selectedDocument?.name} Review</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4} align="stretch">
              {/* Document Preview */}
              <Box borderWidth={1} borderRadius="md" overflow="hidden">
                <iframe
                  src={selectedDocument?.url}
                  width="100%"
                  height="400px"
                  title={selectedDocument?.name}
                />
              </Box>

              {/* Verification Checklist */}
              <Box bg={highlightColor} p={4} borderRadius="md">
                <Heading size="sm" mb={3}>Verification Points</Heading>
                <List spacing={2}>
                  {selectedDocument?.verificationPoints.map((point, index) => (
                    <ListItem key={index}>
                      <ListIcon as={FiInfo} color="blue.500" />
                      {point}
                    </ListItem>
                  ))}
                </List>
              </Box>

              {/* Feedback Form */}
              <FormControl>
                <FormLabel>Verification Feedback</FormLabel>
                <Textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Enter verification feedback..."
                />
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <HStack spacing={4}>
              <Button
                colorScheme="red"
                leftIcon={<FiXCircle />}
                onClick={() => {
                  handleVerification(selectedDocument?.type, 'rejected', feedback);
                  onClose();
                }}
              >
                Reject
              </Button>
              <Button
                colorScheme="green"
                leftIcon={<FiCheckCircle />}
                onClick={() => {
                  handleVerification(selectedDocument?.type, 'verified', feedback);
                  onClose();
                }}
              >
                Verify
              </Button>
            </HStack>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </VStack>
  );
};

export default ApplicantDocumentReview; 