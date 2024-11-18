import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { db, auth } from '../../firebase/config';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Card,
  CardBody,
  SimpleGrid,
  Progress,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Button,
  Badge,
  Icon,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Tooltip,
  useToast,
  useColorModeValue,
  Divider,
  List,
  ListItem,
  ListIcon,
  Textarea,
  Select,
  FormControl,
  FormLabel,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useDisclosure,
} from '@chakra-ui/react';
import {
  FiDollarSign,
  FiUsers,
  FiAlertTriangle,
  FiCheckCircle,
  FiXCircle,
  FiInfo,
  FiFileText,
  FiEdit,
} from 'react-icons/fi';

const FinancialAssessmentReview = ({ applicantId }) => {
  const [applicant, setApplicant] = useState(null);
  const [assessment, setAssessment] = useState({
    incomeVerification: '',
    needAssessment: '',
    riskLevel: 'low',
    comments: '',
    status: 'pending',
  });
  const [loading, setLoading] = useState(true);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const highlightColor = useColorModeValue('blue.50', 'blue.900');

  useEffect(() => {
    fetchApplicantData();
  }, [applicantId]);

  const fetchApplicantData = async () => {
    try {
      const docRef = doc(db, 'users', applicantId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setApplicant(docSnap.data());
        if (docSnap.data().financialAssessment) {
          setAssessment(docSnap.data().financialAssessment);
        }
      }
    } catch (error) {
      console.error('Error fetching applicant data:', error);
      toast({
        title: 'Error loading data',
        status: 'error',
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const calculateFinancialNeed = () => {
    if (!applicant?.financial) return 0;
    
    const income = parseFloat(applicant.financial.householdIncome) || 0;
    const expenses = parseFloat(applicant.financial.monthlyExpenses) || 0;
    const dependents = parseInt(applicant.financial.dependents) || 0;
    
    // Basic need calculation
    const needScore = ((expenses * 12) / (income + 1)) * (dependents + 1);
    return Math.min(Math.round(needScore * 100), 100);
  };

  const handleSaveAssessment = async () => {
    setLoading(true);
    try {
      const docRef = doc(db, 'users', applicantId);
      await updateDoc(docRef, {
        financialAssessment: {
          ...assessment,
          reviewedAt: new Date().toISOString(),
          reviewedBy: auth.currentUser.uid,
        },
      });

      toast({
        title: 'Assessment saved successfully',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Error saving assessment',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    } finally {
      setLoading(false);
      onClose();
    }
  };

  const renderFinancialSummary = () => (
    <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <Stat>
            <StatLabel>Monthly Income</StatLabel>
            <StatNumber>
              ${parseFloat(applicant?.financial?.householdIncome || 0).toLocaleString()}
            </StatNumber>
            <StatHelpText>
              <Icon as={FiUsers} mr={2} />
              {applicant?.financial?.dependents || 0} Dependents
            </StatHelpText>
          </Stat>
        </CardBody>
      </Card>

      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <Stat>
            <StatLabel>Financial Need Score</StatLabel>
            <StatNumber>{calculateFinancialNeed()}%</StatNumber>
            <Progress
              value={calculateFinancialNeed()}
              size="sm"
              colorScheme={calculateFinancialNeed() > 70 ? 'red' : 'green'}
              mt={2}
            />
          </Stat>
        </CardBody>
      </Card>

      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <Stat>
            <StatLabel>Risk Level</StatLabel>
            <StatNumber>
              <Badge
                colorScheme={
                  assessment.riskLevel === 'high' ? 'red' :
                  assessment.riskLevel === 'medium' ? 'yellow' :
                  'green'
                }
                fontSize="lg"
                p={2}
                borderRadius="full"
              >
                {assessment.riskLevel.toUpperCase()}
              </Badge>
            </StatNumber>
            <StatHelpText>
              Last updated: {assessment.reviewedAt ? new Date(assessment.reviewedAt).toLocaleDateString() : 'Never'}
            </StatHelpText>
          </Stat>
        </CardBody>
      </Card>
    </SimpleGrid>
  );

  const renderDocumentVerification = () => (
    <Card bg={bgColor} borderColor={borderColor}>
      <CardBody>
        <VStack align="stretch" spacing={4}>
          <Heading size="md">Document Verification</Heading>
          <Table variant="simple">
            <Thead>
              <Tr>
                <Th>Document Type</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </Tr>
            </Thead>
            <Tbody>
              {Object.entries(applicant?.documents || {}).map(([type, url]) => (
                <Tr key={type}>
                  <Td>{type.replace(/([A-Z])/g, ' $1').trim()}</Td>
                  <Td>
                    <Badge
                      colorScheme={url ? 'green' : 'red'}
                      variant="subtle"
                    >
                      {url ? 'Uploaded' : 'Missing'}
                    </Badge>
                  </Td>
                  <Td>
                    {url && (
                      <Button
                        size="sm"
                        leftIcon={<FiFileText />}
                        onClick={() => window.open(url)}
                      >
                        View
                      </Button>
                    )}
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </VStack>
      </CardBody>
    </Card>
  );

  return (
    <VStack spacing={6} w="100%">
      {renderFinancialSummary()}
      {renderDocumentVerification()}

      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <VStack align="stretch" spacing={4}>
            <HStack justify="space-between">
              <Heading size="md">Financial Assessment</Heading>
              <Button
                leftIcon={<FiEdit />}
                colorScheme="blue"
                onClick={onOpen}
              >
                Update Assessment
              </Button>
            </HStack>

            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
              <Box>
                <Text fontWeight="bold" mb={2}>Income Verification</Text>
                <Text>{assessment.incomeVerification || 'Not reviewed'}</Text>
              </Box>
              <Box>
                <Text fontWeight="bold" mb={2}>Need Assessment</Text>
                <Text>{assessment.needAssessment || 'Not reviewed'}</Text>
              </Box>
            </SimpleGrid>

            <Box>
              <Text fontWeight="bold" mb={2}>Comments</Text>
              <Text>{assessment.comments || 'No comments'}</Text>
            </Box>
          </VStack>
        </CardBody>
      </Card>

      {/* Assessment Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Update Financial Assessment</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <FormControl>
                <FormLabel>Income Verification</FormLabel>
                <Textarea
                  value={assessment.incomeVerification}
                  onChange={(e) => setAssessment({ ...assessment, incomeVerification: e.target.value })}
                  placeholder="Enter income verification details"
                />
              </FormControl>

              <FormControl>
                <FormLabel>Need Assessment</FormLabel>
                <Textarea
                  value={assessment.needAssessment}
                  onChange={(e) => setAssessment({ ...assessment, needAssessment: e.target.value })}
                  placeholder="Enter need assessment details"
                />
              </FormControl>

              <FormControl>
                <FormLabel>Risk Level</FormLabel>
                <Select
                  value={assessment.riskLevel}
                  onChange={(e) => setAssessment({ ...assessment, riskLevel: e.target.value })}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </Select>
              </FormControl>

              <FormControl>
                <FormLabel>Comments</FormLabel>
                <Textarea
                  value={assessment.comments}
                  onChange={(e) => setAssessment({ ...assessment, comments: e.target.value })}
                  placeholder="Enter additional comments"
                />
              </FormControl>

              <FormControl>
                <FormLabel>Status</FormLabel>
                <Select
                  value={assessment.status}
                  onChange={(e) => setAssessment({ ...assessment, status: e.target.value })}
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="needs_revision">Needs Revision</option>
                </Select>
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              Cancel
            </Button>
            <Button
              colorScheme="blue"
              onClick={handleSaveAssessment}
              isLoading={loading}
            >
              Save Assessment
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </VStack>
  );
};

export default FinancialAssessmentReview; 