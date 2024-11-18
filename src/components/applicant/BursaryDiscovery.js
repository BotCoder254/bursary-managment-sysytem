import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useUserProfile } from '../../contexts/UserProfileContext';
import { db } from '../../firebase/config';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { notificationService } from '../../services/notificationService';
import { formatKES } from '../../utils/currency';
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
  SimpleGrid,
  Progress,
  List,
  ListItem,
  ListIcon,
  useColorModeValue,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Divider,
} from '@chakra-ui/react';
import {
  FiDollarSign,
  FiCalendar,
  FiBook,
  FiAward,
  FiCheckCircle,
  FiInfo,
  FiTarget,
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import LoadingState from '../shared/LoadingState';

const BursaryDiscovery = () => {
  const { currentUser } = useAuth();
  const { profile } = useUserProfile();
  const [bursaries, setBursaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  useEffect(() => {
    const fetchBursaries = async () => {
      try {
        setLoading(true);
        setError(null);

        // Create a simple query first to avoid index issues
        const bursariesRef = collection(db, 'bursaries');
        const q = query(bursariesRef);

        const unsubscribe = onSnapshot(
          q,
          (snapshot) => {
            const bursariesData = snapshot.docs
              .map(doc => {
                const data = doc.data();
                return {
                  id: doc.id,
                  name: data.name || '',
                  description: data.description || '',
                  amount: data.amount || 0,
                  deadline: data.deadline ? new Date(data.deadline) : null,
                  field: data.field || '',
                  academicLevel: data.academicLevel || '',
                  requiredDocuments: data.requiredDocuments || [],
                  eligibilityCriteria: data.eligibilityCriteria || [],
                  applicationStages: data.applicationStages || [],
                  questions: data.questions || [],
                  maxApplicants: data.maxApplicants || 0,
                  applicationsCount: data.applicationsCount || 0,
                  minimumGPA: data.minimumGPA || 0,
                  verificationRequirements: data.verificationRequirements || {},
                  status: data.status || 'inactive',
                  createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
                };
              })
              // Filter active bursaries client-side
              .filter(bursary => bursary.status === 'active')
              // Sort by creation date
              .sort((a, b) => b.createdAt - a.createdAt)
              // Add computed properties
              .map(bursary => ({
                ...bursary,
                formattedAmount: formatKES(bursary.amount),
                isExpired: bursary.deadline ? new Date(bursary.deadline) <= new Date() : false,
                availableSlots: bursary.maxApplicants - bursary.applicationsCount,
              }));

            setBursaries(bursariesData);
            setLoading(false);

            // Notify about new bursaries
            snapshot.docChanges().forEach((change) => {
              if (change.type === 'added' && !loading) {
                notificationService.info(
                  'New Bursary Available',
                  `${change.doc.data().name} has been added`
                );
              }
            });
          },
          (error) => {
            console.error('Error fetching bursaries:', error);
            setError(error.message);
            notificationService.error('Error loading bursaries', error.message);
            setLoading(false);
          }
        );

        return () => unsubscribe();
      } catch (error) {
        console.error('Error setting up bursary listener:', error);
        setError(error.message);
        setLoading(false);
      }
    };

    fetchBursaries();
  }, []);

  const handleApply = (bursary) => {
    if (!currentUser) {
      notificationService.warning(
        'Login Required',
        'Please login to apply for bursaries'
      );
      navigate('/login');
      return;
    }

    if (bursary.isExpired) {
      notificationService.warning(
        'Application Closed',
        'This bursary application period has ended'
      );
      return;
    }

    if (bursary.availableSlots <= 0) {
      notificationService.warning(
        'No Available Slots',
        'This bursary has reached its maximum number of applications'
      );
      return;
    }

    if (bursary.minimumGPA && profile?.academic?.gpa) {
      if (parseFloat(profile.academic.gpa) < bursary.minimumGPA) {
        notificationService.warning(
          'GPA Requirement Not Met',
          `This bursary requires a minimum GPA of ${bursary.minimumGPA}`
        );
        return;
      }
    }

    navigate(`/bursaries/${bursary.id}`, { 
      state: { bursary } 
    });
  };

  if (loading) {
    return <LoadingState message="Loading available bursaries..." />;
  }

  if (error) {
    return (
      <Alert status="error">
        <AlertIcon />
        <AlertTitle>Error loading bursaries</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (bursaries.length === 0) {
    return (
      <Alert status="info">
        <AlertIcon />
        <AlertTitle>No Bursaries Available</AlertTitle>
        <AlertDescription>
          There are currently no active bursaries. Please check back later.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
          {bursaries.map((bursary) => (
            <Card
              key={bursary.id}
              bg={bgColor}
              borderColor={borderColor}
              _hover={{ transform: 'translateY(-4px)', shadow: 'md' }}
              transition="all 0.2s"
            >
              <CardBody>
                <VStack align="stretch" spacing={4}>
                  <HStack justify="space-between">
                    <Heading size="md">{bursary.name}</Heading>
                    <Badge 
                      colorScheme={bursary.isExpired ? 'red' : 'green'}
                      variant="solid"
                    >
                      {bursary.isExpired ? 'Closed' : 'Open'}
                    </Badge>
                  </HStack>

                  <Text noOfLines={2} color="gray.600">
                    {bursary.description}
                  </Text>

                  <SimpleGrid columns={2} spacing={4}>
                    <VStack align="start">
                      <Text fontWeight="medium">Required Documents:</Text>
                      <List spacing={1}>
                        {bursary.requiredDocuments.map((doc, index) => (
                          <ListItem key={index}>
                            <ListIcon as={doc.required ? FiCheckCircle : FiInfo} />
                            {doc.name}
                          </ListItem>
                        ))}
                      </List>
                    </VStack>

                    <VStack align="start">
                      <Text fontWeight="medium">Eligibility:</Text>
                      <List spacing={1}>
                        {bursary.eligibilityCriteria.map((criteria, index) => (
                          <ListItem key={index}>
                            <ListIcon as={FiCheckCircle} />
                            {criteria}
                          </ListItem>
                        ))}
                      </List>
                    </VStack>
                  </SimpleGrid>

                  <Divider />

                  <SimpleGrid columns={3} spacing={2}>
                    <Badge colorScheme="blue">
                      <Icon as={FiDollarSign} mr={1} />
                      {bursary.formattedAmount}
                    </Badge>
                    <Badge colorScheme="purple">
                      <Icon as={FiBook} mr={1} />
                      {bursary.field}
                    </Badge>
                    <Badge colorScheme="orange">
                      <Icon as={FiCalendar} mr={1} />
                      {bursary.deadline ? bursary.deadline.toLocaleDateString() : 'No deadline'}
                    </Badge>
                  </SimpleGrid>

                  {bursary.minimumGPA && (
                    <Text fontSize="sm" color="gray.600">
                      Minimum GPA: {bursary.minimumGPA}
                    </Text>
                  )}

                  <HStack justify="space-between">
                    <VStack align="start" spacing={0}>
                      <Text fontSize="sm" color="gray.600">Available Slots</Text>
                      <Badge colorScheme={bursary.availableSlots > 0 ? 'green' : 'red'}>
                        {bursary.availableSlots} remaining
                      </Badge>
                    </VStack>
                    <Button
                      colorScheme="blue"
                      rightIcon={<FiAward />}
                      onClick={() => handleApply(bursary)}
                      isDisabled={
                        bursary.isExpired || 
                        bursary.availableSlots <= 0 ||
                        (bursary.minimumGPA && profile?.academic?.gpa && 
                         parseFloat(profile.academic.gpa) < bursary.minimumGPA)
                      }
                    >
                      Apply Now
                    </Button>
                  </HStack>

                  {Object.values(bursary.verificationRequirements || {}).some(v => v) && (
                    <Text fontSize="sm" color="gray.500">
                      Requires: {' '}
                      {bursary.verificationRequirements.academicVerification && 'Academic '}
                      {bursary.verificationRequirements.financialVerification && 'Financial '}
                      {bursary.verificationRequirements.identityVerification && 'Identity '}
                      verification
                    </Text>
                  )}
                </VStack>
              </CardBody>
            </Card>
          ))}
        </SimpleGrid>
      </VStack>
    </Container>
  );
};

export default BursaryDiscovery; 