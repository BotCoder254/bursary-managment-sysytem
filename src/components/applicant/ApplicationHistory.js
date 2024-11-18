import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../firebase/config';
import { collection, query, where, orderBy, onSnapshot, getDoc, doc } from 'firebase/firestore';
import {
  Container,
  VStack,
  HStack,
  Heading,
  Text,
  Card,
  CardBody,
  Badge,
  SimpleGrid,
  Icon,
  Box,
  useColorModeValue,
  Alert,
  AlertIcon,
  Progress,
  Button,
  Skeleton,
  Divider,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  StatArrow,
} from '@chakra-ui/react';
import { FiClock, FiCheckCircle, FiXCircle, FiAlertTriangle, FiEye, FiRefreshCw } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import { formatKES } from '../../utils/currency';
import ApplicationStageTracker from '../shared/ApplicationStageTracker';
import { notificationService } from '../../services/notificationService';

const ApplicationHistory = () => {
  const { currentUser } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const feedbackBgColor = useColorModeValue('gray.50', 'gray.700');

  const getStatusConfig = (status) => {
    const configs = {
      pending: { 
        icon: FiClock, 
        color: 'yellow', 
        text: 'Pending Review' 
      },
      approved: { 
        icon: FiCheckCircle, 
        color: 'green', 
        text: 'Approved' 
      },
      rejected: { 
        icon: FiXCircle, 
        color: 'red', 
        text: 'Rejected' 
      },
      needs_revision: { 
        icon: FiAlertTriangle, 
        color: 'orange', 
        text: 'Needs Revision' 
      }
    };
    return configs[status] || configs.pending;
  };

  useEffect(() => {
    if (!currentUser) return;
    let unsubscribe;

    const fetchApplications = async () => {
      try {
        setLoading(true);
        setError(null);

        // Create a reference to the applications collection
        const applicationsRef = collection(db, 'applications');

        // Create the query with proper ordering
        const q = query(
          applicationsRef,
          where('userId', '==', currentUser.uid),
          orderBy('submittedAt', 'desc')
        );

        // Set up real-time listener with better error handling
        unsubscribe = onSnapshot(
          q,
          async (snapshot) => {
            try {
              // Process applications in batches to avoid overwhelming the system
              const batchSize = 10;
              const batches = [];
              
              for (let i = 0; i < snapshot.docs.length; i += batchSize) {
                const batch = snapshot.docs.slice(i, i + batchSize);
                batches.push(batch);
              }

              let allApplications = [];

              for (const batch of batches) {
                const batchData = await Promise.all(
                  batch.map(async (docSnapshot) => {
                    const data = docSnapshot.data();
                    
                    try {
                      // Fetch bursary details
                      const bursaryRef = doc(db, 'bursaries', data.bursaryId);
                      const bursaryDoc = await getDoc(bursaryRef);
                      const bursaryData = bursaryDoc.exists() ? bursaryDoc.data() : null;

                      if (!bursaryData) {
                        console.warn(`Bursary not found for application: ${docSnapshot.id}`);
                        return null;
                      }

                      return {
                        id: docSnapshot.id,
                        ...data,
                        bursary: {
                          id: data.bursaryId,
                          ...bursaryData
                        },
                        formattedAmount: formatKES(bursaryData?.amount || 0),
                        submittedAt: data.submittedAt ? new Date(data.submittedAt) : null,
                        reviewedAt: data.reviewedAt ? new Date(data.reviewedAt) : null,
                      };
                    } catch (error) {
                      console.error(`Error processing application ${docSnapshot.id}:`, error);
                      return null;
                    }
                  })
                );

                // Filter out any null results from failed processing
                allApplications = [...allApplications, ...batchData.filter(Boolean)];
              }

              // Sort applications by submission date
              allApplications.sort((a, b) => b.submittedAt - a.submittedAt);

              setApplications(allApplications);
              setLoading(false);
            } catch (error) {
              console.error('Error processing applications:', error);
              notificationService.error(
                'Error processing applications',
                'Please try refreshing the page'
              );
              setError(error.message);
              setLoading(false);
            }
          },
          (error) => {
            console.error('Error fetching applications:', error);
            notificationService.error(
              'Error loading applications',
              'Please check your internet connection and try again'
            );
            setError(error.message);
            setLoading(false);
          }
        );
      } catch (error) {
        console.error('Error setting up applications listener:', error);
        notificationService.error(
          'Error loading applications',
          'Please try again later'
        );
        setError(error.message);
        setLoading(false);
      }
    };

    fetchApplications();

    // Cleanup function
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [currentUser]);

  const getApplicationStats = () => {
    const total = applications.length;
    const pending = applications.filter(app => app.status === 'pending').length;
    const approved = applications.filter(app => app.status === 'approved').length;
    const rejected = applications.filter(app => app.status === 'rejected').length;

    return { total, pending, approved, rejected };
  };

  const stats = getApplicationStats();

  const renderApplicationCard = (application) => (
    <Card key={application.id} bg={bgColor} borderColor={borderColor}>
      <CardBody>
        <VStack align="stretch" spacing={4}>
          <HStack justify="space-between">
            <VStack align="start" spacing={1}>
              <Heading size="md">{application.bursary?.name}</Heading>
              <Text color="gray.600">
                Submitted on {application.submittedAt.toLocaleDateString()}
              </Text>
            </VStack>
            <Badge
              colorScheme={getStatusConfig(application.status).color}
              display="flex"
              alignItems="center"
              px={3}
              py={1}
            >
              <Icon as={getStatusConfig(application.status).icon} mr={2} />
              {getStatusConfig(application.status).text}
            </Badge>
          </HStack>

          <Box>
            <Text fontWeight="medium" mb={2}>Application Progress</Text>
            <ApplicationStageTracker
              stages={application.bursary?.applicationStages || []}
              currentStage={application.currentStage}
              status={application.status}
            />
          </Box>

          <SimpleGrid columns={2} spacing={4}>
            <Box>
              <Text fontWeight="medium">Amount</Text>
              <Text>{application.formattedAmount}</Text>
            </Box>
            <Box>
              <Text fontWeight="medium">Field</Text>
              <Text>{application.bursary?.field}</Text>
            </Box>
          </SimpleGrid>

          {application.feedback && (
            <Box p={4} bg={feedbackBgColor} borderRadius="md">
              <Text fontWeight="medium" mb={2}>Feedback</Text>
              <Text>{application.feedback}</Text>
            </Box>
          )}

          {application.status === 'needs_revision' && (
            <Alert status="warning">
              <AlertIcon />
              <Text>Your application needs revision. Please check the feedback and update accordingly.</Text>
            </Alert>
          )}

          <Button
            leftIcon={<FiEye />}
            variant="outline"
            onClick={() => window.location.href = `/applications/${application.id}`}
          >
            View Details
          </Button>
        </VStack>
      </CardBody>
    </Card>
  );

  if (loading) {
    return (
      <Container maxW="container.xl" py={8}>
        <VStack spacing={8}>
          <Skeleton height="40px" width="200px" />
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6} width="100%">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} height="200px" borderRadius="md" />
            ))}
          </SimpleGrid>
        </VStack>
      </Container>
    );
  }

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        <HStack justify="space-between">
          <Box>
            <Heading size="lg">My Applications</Heading>
            <Text color="gray.600" mt={1}>Track your bursary applications</Text>
          </Box>
          <Button
            leftIcon={<FiRefreshCw />}
            onClick={() => window.location.reload()}
            isLoading={loading}
          >
            Refresh
          </Button>
        </HStack>

        {/* Application Statistics */}
        <SimpleGrid columns={{ base: 2, md: 4 }} spacing={6}>
          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Total Applications</StatLabel>
                <StatNumber>{stats.total}</StatNumber>
                <StatHelpText>
                  <StatArrow type="increase" />
                  All submissions
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Pending Review</StatLabel>
                <StatNumber>{stats.pending}</StatNumber>
                <StatHelpText color="yellow.500">
                  Awaiting response
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Approved</StatLabel>
                <StatNumber>{stats.approved}</StatNumber>
                <StatHelpText color="green.500">
                  Successful applications
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Rejected</StatLabel>
                <StatNumber>{stats.rejected}</StatNumber>
                <StatHelpText color="red.500">
                  Unsuccessful applications
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </SimpleGrid>

        {/* Applications List */}
        {applications.length > 0 ? (
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
            {applications.map(renderApplicationCard)}
          </SimpleGrid>
        ) : (
          <Alert status="info" borderRadius="md">
            <AlertIcon />
            <VStack align="start" spacing={2}>
              <Text fontWeight="medium">No Applications Found</Text>
              <Text>You haven't submitted any bursary applications yet.</Text>
              <Button
                as={Link}
                to="/discover"
                size="sm"
                colorScheme="blue"
                mt={2}
              >
                Browse Available Bursaries
              </Button>
            </VStack>
          </Alert>
        )}
      </VStack>
    </Container>
  );
};

export default ApplicationHistory; 