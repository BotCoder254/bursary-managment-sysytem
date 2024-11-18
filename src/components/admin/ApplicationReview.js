import { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { collection, query, getDocs, updateDoc, doc, where, orderBy, getDoc, increment, onSnapshot } from 'firebase/firestore';
import { auth } from '../../firebase/config';
import {
  Container,
  VStack,
  Heading,
  Text,
  Card,
  CardBody,
  SimpleGrid,
  Button,
  HStack,
  Badge,
  Icon,
  Box,
  useToast,
  useColorModeValue,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  InputGroup,
  Input,
  InputLeftElement,
  Select,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useDisclosure,
  Textarea,
  List,
  ListItem,
  ListIcon,
  Progress,
  Alert,
  AlertIcon,
  Spinner,
  AlertTitle,
  AlertDescription,
  FormControl,
  FormLabel,
} from '@chakra-ui/react';
import {
  FiSearch,
  FiFilter,
  FiMoreVertical,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiAlertTriangle,
  FiMessageSquare,
  FiFileText,
  FiDollarSign,
  FiCalendar,
  FiUser,
  FiDownload,
  FiEye,
} from 'react-icons/fi';
import { formatKES } from '../../utils/currency';
import ApplicationStageTracker from '../shared/ApplicationStageTracker';

const ApplicationReview = () => {
  const [applications, setApplications] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const feedbackBgColor = useColorModeValue('gray.50', 'gray.700');
  const listItemBgColor = useColorModeValue('gray.50', 'gray.700');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const applicationsRef = collection(db, 'applications');
      const q = query(applicationsRef, orderBy('submittedAt', 'desc'));
      
      const unsubscribe = onSnapshot(q, async (snapshot) => {
        try {
          const applicationsData = await Promise.all(
            snapshot.docs.map(async (docSnapshot) => {
              const data = docSnapshot.data();
              
              // Fetch applicant details
              const userRef = doc(db, 'users', data.userId);
              const userDoc = await getDoc(userRef);
              const userData = userDoc.exists() ? userDoc.data() : null;
              
              // Fetch bursary details
              const bursaryRef = doc(db, 'bursaries', data.bursaryId);
              const bursaryDoc = await getDoc(bursaryRef);
              const bursaryData = bursaryDoc.exists() ? bursaryDoc.data() : null;

              // Fetch applicant's profile
              const profileRef = doc(db, 'profiles', data.userId);
              const profileDoc = await getDoc(profileRef);
              const profileData = profileDoc.exists() ? profileDoc.data() : null;

              return {
                id: docSnapshot.id,
                ...data,
                applicant: {
                  ...userData,
                  profile: profileData
                },
                bursary: bursaryData,
                formattedAmount: formatKES(bursaryData?.amount || 0),
                submittedAt: data.submittedAt ? new Date(data.submittedAt) : null,
                reviewedAt: data.reviewedAt ? new Date(data.reviewedAt) : null,
                updatedAt: data.updatedAt ? new Date(data.updatedAt) : null,
              };
            })
          );

          // Filter out applications with missing data
          const validApplications = applicationsData.filter(
            app => app.applicant && app.bursary
          );

          setApplications(validApplications);
        } catch (error) {
          console.error('Error processing applications:', error);
          toast({
            title: 'Error processing applications',
            description: error.message,
            status: 'error',
            duration: 5000,
          });
        }
        setLoading(false);
      });

      return () => unsubscribe();
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast({
        title: 'Error loading applications',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (applicationId, status) => {
    try {
      if (!applicationId) {
        throw new Error('No application ID provided');
      }

      const applicationRef = doc(db, 'applications', applicationId);
      const applicationDoc = await getDoc(applicationRef);

      if (!applicationDoc.exists()) {
        throw new Error('Application not found');
      }

      await updateDoc(applicationRef, {
        status,
        feedback,
        reviewedAt: new Date().toISOString(),
        reviewedBy: auth.currentUser.uid,
        updatedAt: new Date().toISOString()
      });

      // Update bursary applications count if approved
      if (status === 'approved') {
        const bursaryRef = doc(db, 'bursaries', applicationDoc.data().bursaryId);
        await updateDoc(bursaryRef, {
          applicationsCount: increment(1)
        });
      }

      toast({
        title: 'Application status updated',
        status: 'success',
        duration: 3000,
      });

      fetchApplications();
      onClose();
    } catch (error) {
      console.error('Error updating status:', error);
      toast({
        title: 'Error updating status',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
  };

  const handleStageUpdate = async (applicationId, newStage) => {
    try {
      await updateDoc(doc(db, 'applications', applicationId), {
        currentStage: newStage,
        updatedAt: new Date().toISOString(),
      });

      toast({
        title: 'Application stage updated',
        status: 'success',
        duration: 3000,
      });

      fetchApplications();
    } catch (error) {
      toast({
        title: 'Error updating stage',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      pending: { icon: FiClock, color: 'yellow', text: 'Pending Review' },
      approved: { icon: FiCheckCircle, color: 'green', text: 'Approved' },
      rejected: { icon: FiXCircle, color: 'red', text: 'Rejected' },
      needs_revision: { icon: FiAlertTriangle, color: 'orange', text: 'Needs Revision' },
    };
    return configs[status] || configs.pending;
  };

  const filteredApplications = applications.filter(app => {
    const matchesSearch = 
      app.applicant?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.bursary?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || app.status === filter;
    return matchesSearch && matchesFilter;
  });

  const renderApplicationDetails = (application) => (
    <VStack spacing={6} align="stretch">
      {/* Personal Information */}
      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <VStack align="stretch" spacing={4}>
            <Heading size="sm">Personal Information</Heading>
            <SimpleGrid columns={2} spacing={4}>
              <Box>
                <Text fontWeight="bold">Full Name</Text>
                <Text>{application.applicant?.fullName}</Text>
              </Box>
              {/* ... other personal info fields ... */}
            </SimpleGrid>
          </VStack>
        </CardBody>
      </Card>

      {/* Question Responses */}
      {application.questionResponses && Object.keys(application.questionResponses).length > 0 && (
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <VStack align="stretch" spacing={4}>
              <Heading size="sm">Application Responses</Heading>
              <List spacing={3}>
                {Object.entries(application.questionResponses).map(([questionId, response]) => {
                  const question = application.bursary?.questions?.find(q => q.id === questionId);
                  return (
                    <ListItem key={questionId} p={4} bg={listItemBgColor} borderRadius="md">
                      <Text fontWeight="bold" mb={2}>{question?.text || questionId}</Text>
                      <Text>{response}</Text>
                    </ListItem>
                  );
                })}
              </List>
            </VStack>
          </CardBody>
        </Card>
      )}

      {/* Feedback Box */}
      <Box p={4} bg={feedbackBgColor} borderRadius="md">
        <Text fontWeight="bold" mb={2}>Feedback</Text>
        <Text>{application.feedback}</Text>
      </Box>
    </VStack>
  );

  const renderApplicationStats = () => {
    const stats = {
      total: applications.length,
      pending: applications.filter(app => app.status === 'pending').length,
      approved: applications.filter(app => app.status === 'approved').length,
      rejected: applications.filter(app => app.status === 'rejected').length,
      needsRevision: applications.filter(app => app.status === 'needs_revision').length,
    };

    return (
      <SimpleGrid columns={{ base: 2, md: 4 }} spacing={6}>
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <VStack>
              <Text color="gray.500">Total Applications</Text>
              <Heading size="lg">{stats.total}</Heading>
            </VStack>
          </CardBody>
        </Card>
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <VStack>
              <Text color="gray.500">Pending Review</Text>
              <Heading size="lg" color="yellow.500">{stats.pending}</Heading>
            </VStack>
          </CardBody>
        </Card>
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <VStack>
              <Text color="gray.500">Approved</Text>
              <Heading size="lg" color="green.500">{stats.approved}</Heading>
            </VStack>
          </CardBody>
        </Card>
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <VStack>
              <Text color="gray.500">Rejected</Text>
              <Heading size="lg" color="red.500">{stats.rejected}</Heading>
            </VStack>
          </CardBody>
        </Card>
      </SimpleGrid>
    );
  };

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        <HStack justify="space-between">
          <Box>
            <Heading size="lg" mb={2}>Application Review</Heading>
            <Text color="gray.600">Review and manage bursary applications</Text>
          </Box>
        </HStack>

        {/* Application Statistics */}
        {renderApplicationStats()}

        {/* Filters */}
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <HStack spacing={4}>
              <InputGroup maxW="300px">
                <InputLeftElement children={<FiSearch color="gray.500" />} />
                <Input
                  placeholder="Search applications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
              <Select
                maxW="200px"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="needs_revision">Needs Revision</option>
              </Select>
            </HStack>
          </CardBody>
        </Card>

        {/* Loading State */}
        {loading ? (
          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <VStack spacing={4} align="center" py={8}>
                <Spinner size="xl" />
                <Text>Loading applications...</Text>
              </VStack>
            </CardBody>
          </Card>
        ) : applications.length === 0 ? (
          <Alert status="info">
            <AlertIcon />
            <AlertTitle>No Applications Found</AlertTitle>
            <AlertDescription>
              There are currently no applications matching your filters.
            </AlertDescription>
          </Alert>
        ) : (
          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Table variant="simple">
                <Thead>
                  <Tr>
                    <Th>Applicant</Th>
                    <Th>Submitted</Th>
                    <Th>Status</Th>
                    <Th>Actions</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {applications.map((application) => (
                    <Tr key={application.id}>
                      {/* ... application row content ... */}
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </CardBody>
          </Card>
        )}
      </VStack>

      {/* Review Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="4xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Application Review</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedApp && renderApplicationDetails(selectedApp)}
            <Box mt={6}>
              <FormControl>
                <FormLabel>Feedback</FormLabel>
                <Textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Enter feedback for the applicant..."
                />
              </FormControl>
            </Box>
          </ModalBody>
          <ModalFooter>
            <HStack spacing={4}>
              <Button
                colorScheme="green"
                leftIcon={<FiCheckCircle />}
                onClick={() => handleStatusUpdate(selectedApp.id, 'approved')}
              >
                Approve
              </Button>
              <Button
                colorScheme="red"
                leftIcon={<FiXCircle />}
                onClick={() => handleStatusUpdate(selectedApp.id, 'rejected')}
              >
                Reject
              </Button>
              <Button
                colorScheme="yellow"
                leftIcon={<FiMessageSquare />}
                onClick={() => handleStatusUpdate(selectedApp.id, 'needs_revision')}
              >
                Request Revision
              </Button>
            </HStack>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default ApplicationReview; 