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
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useDisclosure,
  FormControl,
  FormLabel,
  Select,
  Textarea,
  List,
  ListItem,
  ListIcon,
} from '@chakra-ui/react';
import {
  FiBook,
  FiAward,
  FiCheckCircle,
  FiXCircle,
  FiAlertTriangle,
  FiBarChart2,
  FiFileText,
  FiEdit,
  FiInfo,
} from 'react-icons/fi';

const AcademicEligibilityReview = ({ applicantId }) => {
  const [applicant, setApplicant] = useState(null);
  const [assessment, setAssessment] = useState({
    academicStanding: '',
    eligibilityStatus: 'pending',
    comments: '',
    recommendedAction: '',
    minimumRequirementsMet: false,
    academicScore: 0,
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
        const data = docSnap.data();
        setApplicant(data);
        if (data.academicAssessment) {
          setAssessment(data.academicAssessment);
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

  const calculateAcademicScore = () => {
    if (!applicant?.academic) return 0;
    let score = 0;

    // GPA Score (40%)
    const gpa = parseFloat(applicant.academic.gpa);
    if (gpa >= 3.5) score += 40;
    else if (gpa >= 3.0) score += 30;
    else if (gpa >= 2.5) score += 20;
    else score += 10;

    // Academic Achievements (30%)
    const achievements = applicant.academic.achievements?.length || 0;
    score += Math.min(achievements * 10, 30);

    // Course Progress (30%)
    const yearOfStudy = parseInt(applicant.academic.yearOfStudy);
    if (yearOfStudy >= 3) score += 30;
    else if (yearOfStudy >= 2) score += 20;
    else score += 10;

    return score;
  };

  const handleSaveAssessment = async () => {
    setLoading(true);
    try {
      const docRef = doc(db, 'users', applicantId);
      await updateDoc(docRef, {
        academicAssessment: {
          ...assessment,
          reviewedAt: new Date().toISOString(),
          reviewedBy: auth.currentUser.uid,
          academicScore: calculateAcademicScore(),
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

  const renderAcademicSummary = () => (
    <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <Stat>
            <StatLabel>GPA</StatLabel>
            <StatNumber>{applicant?.academic?.gpa || 'N/A'}</StatNumber>
            <StatHelpText>
              <Badge colorScheme={parseFloat(applicant?.academic?.gpa) >= 3.0 ? 'green' : 'yellow'}>
                {parseFloat(applicant?.academic?.gpa) >= 3.0 ? 'Meets Criteria' : 'Below Target'}
              </Badge>
            </StatHelpText>
          </Stat>
        </CardBody>
      </Card>

      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <Stat>
            <StatLabel>Academic Score</StatLabel>
            <StatNumber>{calculateAcademicScore()}%</StatNumber>
            <Progress
              value={calculateAcademicScore()}
              size="sm"
              colorScheme={calculateAcademicScore() >= 70 ? 'green' : 'yellow'}
              mt={2}
            />
          </Stat>
        </CardBody>
      </Card>

      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <Stat>
            <StatLabel>Eligibility Status</StatLabel>
            <StatNumber>
              <Badge
                colorScheme={
                  assessment.eligibilityStatus === 'approved' ? 'green' :
                  assessment.eligibilityStatus === 'rejected' ? 'red' :
                  'yellow'
                }
                fontSize="lg"
                p={2}
                borderRadius="full"
              >
                {assessment.eligibilityStatus.toUpperCase()}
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

  const renderAcademicDetails = () => (
    <Card bg={bgColor} borderColor={borderColor}>
      <CardBody>
        <VStack align="stretch" spacing={6}>
          <HStack justify="space-between">
            <Heading size="md">Academic Details</Heading>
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
              <Text fontWeight="bold" mb={2}>Institution</Text>
              <Text>{applicant?.academic?.institution || 'Not provided'}</Text>
            </Box>
            <Box>
              <Text fontWeight="bold" mb={2}>Course</Text>
              <Text>{applicant?.academic?.course || 'Not provided'}</Text>
            </Box>
            <Box>
              <Text fontWeight="bold" mb={2}>Year of Study</Text>
              <Text>{applicant?.academic?.yearOfStudy || 'Not provided'}</Text>
            </Box>
            <Box>
              <Text fontWeight="bold" mb={2}>Expected Graduation</Text>
              <Text>{applicant?.academic?.expectedGraduation || 'Not provided'}</Text>
            </Box>
          </SimpleGrid>

          <Box>
            <Text fontWeight="bold" mb={2}>Academic Achievements</Text>
            <List spacing={2}>
              {applicant?.academic?.achievements?.map((achievement, index) => (
                <ListItem key={index}>
                  <ListIcon as={FiAward} color="green.500" />
                  {achievement}
                </ListItem>
              ))}
            </List>
          </Box>

          <Box>
            <Text fontWeight="bold" mb={2}>Assessment Comments</Text>
            <Text>{assessment.comments || 'No comments provided'}</Text>
          </Box>
        </VStack>
      </CardBody>
    </Card>
  );

  return (
    <VStack spacing={6} w="100%">
      {renderAcademicSummary()}
      {renderAcademicDetails()}

      {/* Assessment Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Update Academic Assessment</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <FormControl>
                <FormLabel>Academic Standing</FormLabel>
                <Select
                  value={assessment.academicStanding}
                  onChange={(e) => setAssessment({ ...assessment, academicStanding: e.target.value })}
                >
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="average">Average</option>
                  <option value="below_average">Below Average</option>
                  <option value="poor">Poor</option>
                </Select>
              </FormControl>

              <FormControl>
                <FormLabel>Eligibility Status</FormLabel>
                <Select
                  value={assessment.eligibilityStatus}
                  onChange={(e) => setAssessment({ ...assessment, eligibilityStatus: e.target.value })}
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="conditional">Conditional</option>
                </Select>
              </FormControl>

              <FormControl>
                <FormLabel>Recommended Action</FormLabel>
                <Select
                  value={assessment.recommendedAction}
                  onChange={(e) => setAssessment({ ...assessment, recommendedAction: e.target.value })}
                >
                  <option value="proceed">Proceed with Application</option>
                  <option value="review">Additional Review Required</option>
                  <option value="documents">Request Additional Documents</option>
                  <option value="reject">Reject Application</option>
                </Select>
              </FormControl>

              <FormControl>
                <FormLabel>Assessment Comments</FormLabel>
                <Textarea
                  value={assessment.comments}
                  onChange={(e) => setAssessment({ ...assessment, comments: e.target.value })}
                  placeholder="Enter assessment comments..."
                />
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

export default AcademicEligibilityReview; 