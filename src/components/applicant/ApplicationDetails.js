import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../firebase/config';
import { doc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import {
  Container,
  VStack,
  HStack,
  Heading,
  Text,
  Card,
  CardBody,
  Button,
  Badge,
  Icon,
  Box,
  useToast,
  useColorModeValue,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useDisclosure,
  SimpleGrid,
  Divider,
} from '@chakra-ui/react';
import {
  FiEdit2,
  FiTrash2,
  FiAlertTriangle,
  FiCheckCircle,
  FiXCircle,
  FiClock,
} from 'react-icons/fi';
import { formatKES } from '../../utils/currency';
import ApplicationStageTracker from '../shared/ApplicationStageTracker';
import LoadingState from '../shared/LoadingState';

const ApplicationDetails = () => {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  useEffect(() => {
    fetchApplicationDetails();
  }, [id]);

  const fetchApplicationDetails = async () => {
    try {
      const docRef = doc(db, 'applications', id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        
        // Fetch bursary details
        const bursaryDoc = await getDoc(doc(db, 'bursaries', data.bursaryId));
        const bursaryData = bursaryDoc.exists() ? bursaryDoc.data() : null;

        setApplication({
          id: docSnap.id,
          ...data,
          bursary: bursaryData,
          formattedAmount: formatKES(bursaryData?.amount || 0),
        });
      }
      setLoading(false);
    } catch (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  const handleEdit = () => {
    if (application.editCount >= 3) {
      toast({
        title: 'Edit limit reached',
        description: 'You can only edit your application 3 times',
        status: 'warning',
        duration: 5000,
      });
      return;
    }
    navigate(`/applications/${id}/edit`);
  };

  const handleDelete = async () => {
    try {
      await deleteDoc(doc(db, 'applications', id));
      toast({
        title: 'Application deleted successfully',
        status: 'success',
        duration: 3000,
      });
      navigate('/applications');
    } catch (error) {
      toast({
        title: 'Error deleting application',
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

  if (loading) {
    return <LoadingState message="Loading application details..." />;
  }

  if (error) {
    return (
      <Alert status="error">
        <AlertIcon />
        <AlertTitle>Error loading application</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!application) {
    return (
      <Alert status="info">
        <AlertIcon />
        <AlertTitle>Application not found</AlertTitle>
        <AlertDescription>This application may have been deleted.</AlertDescription>
      </Alert>
    );
  }

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <VStack align="stretch" spacing={6}>
              <HStack justify="space-between">
                <VStack align="start" spacing={1}>
                  <Heading size="lg">{application.bursary?.name}</Heading>
                  <Text color="gray.600">
                    Submitted on {new Date(application.submittedAt).toLocaleDateString()}
                  </Text>
                </VStack>
                <Badge
                  colorScheme={getStatusConfig(application.status).color}
                  p={2}
                  display="flex"
                  alignItems="center"
                >
                  <Icon as={getStatusConfig(application.status).icon} mr={2} />
                  {getStatusConfig(application.status).text}
                </Badge>
              </HStack>

              <HStack>
                <Button
                  leftIcon={<FiEdit2 />}
                  colorScheme="blue"
                  onClick={handleEdit}
                  isDisabled={application.editCount >= 3}
                >
                  Edit Application ({3 - (application.editCount || 0)} edits remaining)
                </Button>
                <Button
                  leftIcon={<FiTrash2 />}
                  colorScheme="red"
                  variant="outline"
                  onClick={onOpen}
                >
                  Delete Application
                </Button>
              </HStack>
            </VStack>
          </CardBody>
        </Card>

        {/* Application Progress */}
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <VStack align="stretch" spacing={4}>
              <Heading size="md">Application Progress</Heading>
              <ApplicationStageTracker
                stages={application.bursary?.applicationStages || []}
                currentStage={application.currentStage}
                status={application.status}
              />
            </VStack>
          </CardBody>
        </Card>

        {/* Application Details */}
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
          {/* Personal Information */}
          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <VStack align="stretch" spacing={4}>
                <Heading size="md">Personal Information</Heading>
                <SimpleGrid columns={2} spacing={4}>
                  {Object.entries(application.personalInfo || {}).map(([key, value]) => (
                    <Box key={key}>
                      <Text fontWeight="bold">{key.replace(/([A-Z])/g, ' $1').trim()}</Text>
                      <Text>{value}</Text>
                    </Box>
                  ))}
                </SimpleGrid>
              </VStack>
            </CardBody>
          </Card>

          {/* Academic Information */}
          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <VStack align="stretch" spacing={4}>
                <Heading size="md">Academic Information</Heading>
                <SimpleGrid columns={2} spacing={4}>
                  {Object.entries(application.academicInfo || {}).map(([key, value]) => (
                    <Box key={key}>
                      <Text fontWeight="bold">{key.replace(/([A-Z])/g, ' $1').trim()}</Text>
                      <Text>{value}</Text>
                    </Box>
                  ))}
                </SimpleGrid>
              </VStack>
            </CardBody>
          </Card>
        </SimpleGrid>

        {/* Feedback Section */}
        {application.feedback && (
          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <VStack align="stretch" spacing={4}>
                <Heading size="md">Feedback</Heading>
                <Text>{application.feedback}</Text>
              </VStack>
            </CardBody>
          </Card>
        )}

        {/* Delete Confirmation Modal */}
        <Modal isOpen={isOpen} onClose={onClose}>
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>Delete Application</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <Text>Are you sure you want to delete this application? This action cannot be undone.</Text>
            </ModalBody>
            <ModalFooter>
              <Button variant="ghost" mr={3} onClick={onClose}>
                Cancel
              </Button>
              <Button colorScheme="red" onClick={handleDelete}>
                Delete
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </VStack>
    </Container>
  );
};

export default ApplicationDetails; 