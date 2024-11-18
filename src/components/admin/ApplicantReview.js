import { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { doc, getDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import {
  Container,
  VStack,
  HStack,
  Box,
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
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  List,
  ListItem,
  ListIcon,
  Divider,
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
  Textarea,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Tooltip,
  FormControl,
  FormLabel,
} from '@chakra-ui/react';
import {
  FiUser,
  FiBook,
  FiDollarSign,
  FiFileText,
  FiCheckCircle,
  FiXCircle,
  FiAlertTriangle,
  FiClock,
  FiTrendingUp,
  FiDownload,
  FiBarChart2,
  FiCalendar,
  FiPieChart,
} from 'react-icons/fi';

const ApplicantReview = ({ applicantId }) => {
  const [applicant, setApplicant] = useState(null);
  const [applications, setApplications] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const highlightColor = useColorModeValue('blue.50', 'blue.900');
  const [selectedApplication, setSelectedApplication] = useState(null);

  useEffect(() => {
    fetchApplicantData();
  }, [applicantId]);

  const fetchApplicantData = async () => {
    try {
      // Fetch applicant profile
      const applicantDoc = await getDoc(doc(db, 'users', applicantId));
      setApplicant(applicantDoc.data());

      // Fetch all applications
      const applicationsQuery = query(
        collection(db, 'applications'),
        where('userId', '==', applicantId)
      );
      const applicationsSnapshot = await getDocs(applicationsQuery);
      const applicationsData = applicationsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setApplications(applicationsData);

      // Calculate metrics
      calculateMetrics(applicationsData);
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

  const calculateMetrics = (apps) => {
    const totalApplications = apps.length;
    const approvedApplications = apps.filter(app => app.status === 'approved').length;
    const averageResponseTime = calculateAverageResponseTime(apps);
    const documentCompletionRate = calculateDocumentCompletionRate(applicant?.documents);
    const academicScore = calculateAcademicScore(applicant?.academic);

    setMetrics({
      totalApplications,
      approvedApplications,
      successRate: (approvedApplications / totalApplications) * 100,
      averageResponseTime,
      documentCompletionRate,
      academicScore,
    });
  };

  const calculateAverageResponseTime = (apps) => {
    const responseTimes = apps
      .filter(app => app.reviewedAt)
      .map(app => {
        const submitted = new Date(app.submittedAt);
        const reviewed = new Date(app.reviewedAt);
        return (reviewed - submitted) / (1000 * 60 * 60 * 24); // Convert to days
      });

    if (responseTimes.length === 0) return 0;
    return responseTimes.reduce((a, b) => a + b) / responseTimes.length;
  };

  const calculateDocumentCompletionRate = (documents) => {
    if (!documents) return 0;
    const total = Object.keys(documents).length;
    const completed = Object.values(documents).filter(Boolean).length;
    return (completed / total) * 100;
  };

  const calculateAcademicScore = (academic) => {
    if (!academic) return 0;
    const gpaScore = (parseFloat(academic.gpa) / 4) * 60; // GPA worth 60%
    const achievementsScore = academic.achievements ? 20 : 0; // Achievements worth 20%
    const extracurricularScore = academic.extracurricularActivities ? 20 : 0; // Extracurricular worth 20%
    return gpaScore + achievementsScore + extracurricularScore;
  };

  const handleStatusUpdate = async (applicationId, newStatus) => {
    try {
      await updateDoc(doc(db, 'applications', applicationId), {
        status: newStatus,
        feedback,
        reviewedAt: new Date().toISOString(),
      });

      toast({
        title: 'Application status updated',
        status: 'success',
        duration: 3000,
      });

      fetchApplicantData();
      onClose();
    } catch (error) {
      toast({
        title: 'Error updating status',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
  };

  if (!applicant) return null;

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        {/* Header */}
        <Box>
          <Heading size="lg" mb={2}>{applicant.fullName}</Heading>
          <Text color="gray.600">Student ID: {applicant.studentId}</Text>
        </Box>

        {/* Key Metrics */}
        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Success Rate</StatLabel>
                <StatNumber>{metrics?.successRate.toFixed(1)}%</StatNumber>
                <StatHelpText>
                  <Icon as={FiTrendingUp} mr={2} />
                  Application Success
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Document Completion</StatLabel>
                <StatNumber>{metrics?.documentCompletionRate.toFixed(1)}%</StatNumber>
                <Progress
                  value={metrics?.documentCompletionRate}
                  size="sm"
                  colorScheme="green"
                  mt={2}
                />
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Academic Score</StatLabel>
                <StatNumber>{metrics?.academicScore.toFixed(1)}/100</StatNumber>
                <Progress
                  value={metrics?.academicScore}
                  size="sm"
                  colorScheme="blue"
                  mt={2}
                />
              </Stat>
            </CardBody>
          </Card>
        </SimpleGrid>

        {/* Detailed Information */}
        <Tabs>
          <TabList>
            <Tab><Icon as={FiUser} mr={2} /> Profile</Tab>
            <Tab><Icon as={FiBook} mr={2} /> Academic</Tab>
            <Tab><Icon as={FiDollarSign} mr={2} /> Financial</Tab>
            <Tab><Icon as={FiBarChart2} mr={2} /> Applications</Tab>
          </TabList>

          <TabPanels>
            {/* Profile Panel */}
            <TabPanel>
              <SimpleGrid columns={2} spacing={6}>
                <Card>
                  <CardBody>
                    <VStack align="stretch" spacing={4}>
                      <Heading size="sm">Personal Information</Heading>
                      <List spacing={3}>
                        <ListItem>
                          <HStack>
                            <Icon as={FiUser} color="blue.500" />
                            <Text fontWeight="medium">Email:</Text>
                            <Text>{applicant.email}</Text>
                          </HStack>
                        </ListItem>
                        <ListItem>
                          <HStack>
                            <Icon as={FiBook} color="blue.500" />
                            <Text fontWeight="medium">Institution:</Text>
                            <Text>{applicant.institution}</Text>
                          </HStack>
                        </ListItem>
                        {/* Add more personal details */}
                      </List>
                    </VStack>
                  </CardBody>
                </Card>

                <Card>
                  <CardBody>
                    <VStack align="stretch" spacing={4}>
                      <Heading size="sm">Documents</Heading>
                      <List spacing={3}>
                        {Object.entries(applicant.documents || {}).map(([key, url]) => (
                          <ListItem key={key}>
                            <HStack justify="space-between">
                              <HStack>
                                <Icon as={FiFileText} color="blue.500" />
                                <Text>{key.replace(/([A-Z])/g, ' $1').trim()}</Text>
                              </HStack>
                              {url ? (
                                <Button
                                  size="sm"
                                  leftIcon={<FiDownload />}
                                  onClick={() => window.open(url)}
                                >
                                  Download
                                </Button>
                              ) : (
                                <Badge colorScheme="red">Missing</Badge>
                              )}
                            </HStack>
                          </ListItem>
                        ))}
                      </List>
                    </VStack>
                  </CardBody>
                </Card>
              </SimpleGrid>
            </TabPanel>

            {/* Academic Panel */}
            <TabPanel>
              <SimpleGrid columns={2} spacing={6}>
                <Card>
                  <CardBody>
                    <VStack align="stretch" spacing={4}>
                      <Heading size="sm">Academic Performance</Heading>
                      <Box>
                        <Text fontWeight="medium">GPA</Text>
                        <Progress
                          value={(parseFloat(applicant.academic?.gpa) / 4) * 100}
                          size="lg"
                          colorScheme="green"
                        />
                        <Text mt={2}>{applicant.academic?.gpa} / 4.0</Text>
                      </Box>
                      <Box>
                        <Text fontWeight="medium">Course</Text>
                        <Text>{applicant.academic?.course}</Text>
                      </Box>
                      <Box>
                        <Text fontWeight="medium">Year of Study</Text>
                        <Text>{applicant.academic?.yearOfStudy}</Text>
                      </Box>
                    </VStack>
                  </CardBody>
                </Card>

                <Card>
                  <CardBody>
                    <VStack align="stretch" spacing={4}>
                      <Heading size="sm">Achievements</Heading>
                      <Text>{applicant.academic?.achievements}</Text>
                      
                      <Divider />
                      
                      <Heading size="sm">Extracurricular Activities</Heading>
                      <Text>{applicant.academic?.extracurricularActivities}</Text>
                    </VStack>
                  </CardBody>
                </Card>
              </SimpleGrid>
            </TabPanel>

            {/* Financial Panel */}
            <TabPanel>
              <SimpleGrid columns={2} spacing={6}>
                <Card>
                  <CardBody>
                    <VStack align="stretch" spacing={4}>
                      <Heading size="sm">Financial Information</Heading>
                      <SimpleGrid columns={2} spacing={4}>
                        <Box>
                          <Text fontWeight="medium">Monthly Income</Text>
                          <Text>${applicant.financial?.monthlyIncome}</Text>
                        </Box>
                        <Box>
                          <Text fontWeight="medium">Monthly Expenses</Text>
                          <Text>${applicant.financial?.monthlyExpenses}</Text>
                        </Box>
                        <Box>
                          <Text fontWeight="medium">Dependents</Text>
                          <Text>{applicant.financial?.dependents}</Text>
                        </Box>
                      </SimpleGrid>
                    </VStack>
                  </CardBody>
                </Card>

                <Card>
                  <CardBody>
                    <VStack align="stretch" spacing={4}>
                      <Heading size="sm">Financial Need Statement</Heading>
                      <Text>{applicant.financial?.financialNeed}</Text>
                    </VStack>
                  </CardBody>
                </Card>
              </SimpleGrid>
            </TabPanel>

            {/* Applications Panel */}
            <TabPanel>
              <Card>
                <CardBody>
                  <VStack align="stretch" spacing={6}>
                    <Heading size="sm">Application History</Heading>
                    <Table variant="simple">
                      <Thead>
                        <Tr>
                          <Th>Bursary</Th>
                          <Th>Amount</Th>
                          <Th>Submitted</Th>
                          <Th>Status</Th>
                          <Th>Actions</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {applications.map((application) => (
                          <Tr key={application.id}>
                            <Td>{application.bursaryName}</Td>
                            <Td>${application.amountRequested}</Td>
                            <Td>{new Date(application.submittedAt).toLocaleDateString()}</Td>
                            <Td>
                              <Badge
                                colorScheme={
                                  application.status === 'approved' ? 'green' :
                                  application.status === 'rejected' ? 'red' :
                                  'yellow'
                                }
                              >
                                {application.status}
                              </Badge>
                            </Td>
                            <Td>
                              <Button
                                size="sm"
                                onClick={() => {
                                  setFeedback(application.feedback || '');
                                  onOpen();
                                }}
                              >
                                Review
                              </Button>
                            </Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                  </VStack>
                </CardBody>
              </Card>
            </TabPanel>
          </TabPanels>
        </Tabs>

        {/* Review Modal */}
        <Modal isOpen={isOpen} onClose={onClose}>
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>Review Application</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <VStack spacing={4}>
                <FormControl>
                  <FormLabel>Feedback</FormLabel>
                  <Textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Enter feedback for the applicant..."
                  />
                </FormControl>
              </VStack>
            </ModalBody>
            <ModalFooter>
              <HStack spacing={4}>
                <Button
                  colorScheme="green"
                  onClick={() => handleStatusUpdate(selectedApplication?.id, 'approved')}
                >
                  Approve
                </Button>
                <Button
                  colorScheme="red"
                  onClick={() => handleStatusUpdate(selectedApplication?.id, 'rejected')}
                >
                  Reject
                </Button>
                <Button variant="ghost" onClick={onClose}>
                  Cancel
                </Button>
              </HStack>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </VStack>
    </Container>
  );
};

export default ApplicantReview; 