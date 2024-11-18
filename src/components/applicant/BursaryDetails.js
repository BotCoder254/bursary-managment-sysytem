import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../firebase/config';
import { 
  doc, 
  getDoc, 
  collection, 
  addDoc,
  query,
  where,
  getDocs,
  updateDoc,
  increment
} from 'firebase/firestore';
import {
  Container,
  VStack,
  HStack,
  Heading,
  Text,
  Card,
  CardBody,
  Badge,
  Button,
  Box,
  SimpleGrid,
  Icon,
  List,
  ListItem,
  ListIcon,
  useToast,
  useColorModeValue,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useDisclosure,
  Progress,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Divider,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
} from '@chakra-ui/react';
import {
  FiDollarSign,
  FiCalendar,
  FiBook,
  FiCheckCircle,
  FiTarget,
  FiAward,
  FiClock,
  FiAlertTriangle,
  FiFileText,
  FiUsers,
  FiInfo,
} from 'react-icons/fi';
import BursaryApplicationForm from './BursaryApplicationForm';
import ApplicationStageTracker from '../shared/ApplicationStageTracker';
import { bursaryService } from '../../services/bursaryService';
import { notificationService } from '../../services/notificationService';
import { formatKES } from '../../utils/currency';
import LoadingState from '../shared/LoadingState';

const BursaryDetails = () => {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const [bursary, setBursary] = useState({
    name: '',
    description: '',
    amount: 0,
    deadline: '',
    field: '',
    academicLevel: '',
    requirements: [],
    requiredDocuments: [],
    eligibilityCriteria: [],
    status: 'active',
  });
  const [loading, setLoading] = useState(true);
  const [existingApplication, setExistingApplication] = useState(null);
  const [applicationStage, setApplicationStage] = useState(1);

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const highlightColor = useColorModeValue('blue.50', 'blue.900');

  useEffect(() => {
    fetchBursaryDetails();
    if (currentUser) {
      checkExistingApplication();
    }
  }, [id, currentUser]);

  const fetchBursaryDetails = async () => {
    try {
      const docRef = doc(db, 'bursaries', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const bursaryData = docSnap.data();
        setBursary({
          ...bursary,
          ...bursaryData,
          id: docSnap.id,
          requiredDocuments: bursaryData.requiredDocuments || [],
          eligibilityCriteria: bursaryData.eligibilityCriteria || [],
        });
      } else {
        notificationService.error('Bursary not found');
        navigate('/discover');
      }
    } catch (error) {
      console.error('Error fetching bursary:', error);
      notificationService.error('Error loading bursary details', error.message);
    } finally {
      setLoading(false);
    }
  };

  const checkExistingApplication = async () => {
    try {
      const applicationsRef = collection(db, 'applications');
      const q = query(
        applicationsRef,
        where('userId', '==', currentUser.uid),
        where('bursaryId', '==', id)
      );
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        setExistingApplication(querySnapshot.docs[0].data());
      }
    } catch (error) {
      console.error('Error checking existing application:', error);
    }
  };

  const handleApplicationSubmit = async (formData) => {
    try {
      await bursaryService.submitApplication(id, {
        userId: currentUser.uid,
        bursaryId: id,
        bursaryName: bursary.name,
        ...formData
      });

      navigate('/applications');
    } catch (error) {
      notificationService.error('Error submitting application', error.message);
    }
  };

  if (!bursary) return null;

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        {loading ? (
          <LoadingState message="Loading bursary details..." />
        ) : (
          <>
            {/* Bursary Overview Card */}
            <Card bg={bgColor} borderColor={borderColor}>
              <CardBody>
                <VStack align="stretch" spacing={6}>
                  <HStack justify="space-between" wrap="wrap">
                    <VStack align="start" spacing={2}>
                      <Heading size="lg">{bursary.name}</Heading>
                      <Badge
                        colorScheme={new Date(bursary.deadline) > new Date() ? 'green' : 'red'}
                        p={2}
                        borderRadius="full"
                      >
                        {new Date(bursary.deadline) > new Date() ? 'Open' : 'Closed'}
                      </Badge>
                    </VStack>
                    <HStack>
                      <Stat>
                        <StatLabel>Available Slots</StatLabel>
                        <StatNumber>{bursary.maxApplicants - (bursary.applications?.length || 0)}</StatNumber>
                        <StatHelpText>
                          <Icon as={FiUsers} mr={2} />
                          Total: {bursary.maxApplicants}
                        </StatHelpText>
                      </Stat>
                    </HStack>
                  </HStack>

                  <Text color="gray.600">{bursary.description}</Text>

                  <SimpleGrid columns={{ base: 2, md: 4 }} spacing={6}>
                    <Box>
                      <Text fontWeight="bold" mb={1}>Amount</Text>
                      <HStack>
                        <Icon as={FiDollarSign} color="green.500" />
                        <Text>{formatKES(bursary.amount)}</Text>
                      </HStack>
                    </Box>
                    <Box>
                      <Text fontWeight="bold" mb={1}>Deadline</Text>
                      <HStack>
                        <Icon as={FiCalendar} color="red.500" />
                        <Text>{new Date(bursary.deadline).toLocaleDateString()}</Text>
                      </HStack>
                    </Box>
                    <Box>
                      <Text fontWeight="bold" mb={1}>Field of Study</Text>
                      <HStack>
                        <Icon as={FiBook} color="blue.500" />
                        <Text>{bursary.field}</Text>
                      </HStack>
                    </Box>
                    <Box>
                      <Text fontWeight="bold" mb={1}>Academic Level</Text>
                      <HStack>
                        <Icon as={FiTarget} color="purple.500" />
                        <Text>{bursary.academicLevel}</Text>
                      </HStack>
                    </Box>
                  </SimpleGrid>

                  <Divider />

                  <Tabs variant="enclosed">
                    <TabList>
                      <Tab>Requirements</Tab>
                      <Tab>Documents</Tab>
                      <Tab>Eligibility</Tab>
                    </TabList>

                    <TabPanels>
                      <TabPanel>
                        <List spacing={2}>
                          {bursary.requirements.map((req, index) => (
                            <ListItem key={index}>
                              <ListIcon as={FiCheckCircle} color="green.500" />
                              {req}
                            </ListItem>
                          ))}
                        </List>
                      </TabPanel>

                      <TabPanel>
                        <List spacing={2}>
                          {bursary.requiredDocuments.map((doc, index) => (
                            <ListItem key={index}>
                              <ListIcon as={doc.required ? FiCheckCircle : FiAlertTriangle} 
                                      color={doc.required ? "green.500" : "orange.500"} />
                              <Text fontWeight="medium">{doc.name}</Text>
                              <Text fontSize="sm" color="gray.600">{doc.description}</Text>
                              <Text fontSize="xs" color="gray.500">
                                Format: {doc.format.join(', ')} | Max size: {doc.maxSize}MB
                              </Text>
                            </ListItem>
                          ))}
                        </List>
                      </TabPanel>

                      <TabPanel>
                        <List spacing={2}>
                          {bursary.eligibilityCriteria.map((criteria, index) => (
                            <ListItem key={index}>
                              <ListIcon as={FiCheckCircle} color="green.500" />
                              {criteria}
                            </ListItem>
                          ))}
                        </List>
                      </TabPanel>
                    </TabPanels>
                  </Tabs>

                  {existingApplication ? (
                    <Card bg={highlightColor} p={4}>
                      <HStack>
                        <Icon as={FiClock} color="blue.500" boxSize={6} />
                        <VStack align="start" spacing={1}>
                          <Text fontWeight="medium">Application Status: {existingApplication.status}</Text>
                          <Text fontSize="sm">
                            Submitted on: {new Date(existingApplication.submittedAt).toLocaleDateString()}
                          </Text>
                        </VStack>
                      </HStack>
                    </Card>
                  ) : (
                    <Button
                      colorScheme="blue"
                      size="lg"
                      rightIcon={<FiAward />}
                      onClick={onOpen}
                      isDisabled={
                        new Date(bursary.deadline) <= new Date() ||
                        bursary.applicationsCount >= bursary.maxApplicants
                      }
                    >
                      {bursary.applicationsCount >= bursary.maxApplicants 
                        ? 'No Slots Available' 
                        : 'Apply Now'
                      }
                    </Button>
                  )}
                </VStack>
              </CardBody>
            </Card>
          </>
        )}

        {/* Application Modal */}
        <Modal isOpen={isOpen} onClose={onClose} size="4xl">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>Apply for {bursary.name}</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <Box mb={6}>
                <Heading size="sm" mb={4}>Application Progress</Heading>
                <ApplicationStageTracker
                  stages={bursary.applicationStages}
                  currentStage={applicationStage}
                  status={existingApplication?.status}
                />
              </Box>
              <BursaryApplicationForm
                bursary={bursary}
                currentUser={currentUser}
                onSubmit={handleApplicationSubmit}
              />
            </ModalBody>
          </ModalContent>
        </Modal>
      </VStack>
    </Container>
  );
};

export default BursaryDetails; 
