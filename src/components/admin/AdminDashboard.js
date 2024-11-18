import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../firebase/config';
import { collection, query, getDocs, where, onSnapshot, orderBy } from 'firebase/firestore';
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
  Progress,
  useColorModeValue,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  StatArrow,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Badge,
  Divider,
} from '@chakra-ui/react';
import { Link } from 'react-router-dom';
import {
  FiUsers,
  FiDollarSign,
  FiFileText,
  FiAward,
  FiTrendingUp,
  FiAlertTriangle,
  FiCheckCircle,
  FiClock,
  FiPieChart,
  FiBook,
} from 'react-icons/fi';

// Import review components
import ApplicantDocumentReview from './ApplicantDocumentReview';
import FinancialAssessmentReview from './FinancialAssessmentReview';
import AcademicEligibilityReview from './AcademicEligibilityReview';

// Import currency utility
import { formatKES } from '../../utils/currency';

// Import notification service
import { notificationService } from '../../services/notificationService';

// Add these functions at the top of the component
const calculateBursaryStats = (bursaries) => {
  if (!bursaries || !Array.isArray(bursaries)) return {
    totalBursaries: 0,
    activeBursaries: 0,
    totalFunds: 0,
    allocatedFunds: 0,
  };

  return {
    totalBursaries: bursaries.length,
    activeBursaries: bursaries.filter(b => b.status === 'active').length,
    totalFunds: bursaries.reduce((acc, curr) => acc + (curr.amount || 0), 0),
    allocatedFunds: bursaries.reduce((acc, curr) => acc + (curr.allocatedAmount || 0), 0),
  };
};

const calculateApplicationStats = (applications) => {
  return {
    totalApplications: applications.length,
    pendingApplications: applications.filter(app => app.status === 'pending').length,
    approvedApplications: applications.filter(app => app.status === 'approved').length,
    rejectedApplications: applications.filter(app => app.status === 'rejected').length,
  };
};

const AdminDashboard = () => {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({
    totalBursaries: 0,
    activeBursaries: 0,
    totalApplications: 0,
    pendingApplications: 0,
    totalFunds: 0,
    allocatedFunds: 0,
    totalApplicants: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentApplications, setRecentApplications] = useState([]);
  const [selectedApplicant, setSelectedApplicant] = useState(null);

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const hoverBgColor = useColorModeValue('gray.50', 'gray.700');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Add real-time listeners for dashboard data
  useEffect(() => {
    const unsubscribers = [];

    // Bursaries listener
    const bursariesRef = collection(db, 'bursaries');
    const bursariesUnsubscribe = onSnapshot(
      query(bursariesRef, orderBy('createdAt', 'desc')),
      (snapshot) => {
        const bursaries = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        // Calculate bursary stats
        const bursaryStats = {
          totalBursaries: bursaries.length,
          activeBursaries: bursaries.filter(b => b.status === 'active').length,
          totalFunds: bursaries.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0),
          allocatedFunds: bursaries.reduce((acc, curr) => acc + (Number(curr.allocatedAmount) || 0), 0),
        };

        setStats(prev => ({
          ...prev,
          ...bursaryStats
        }));
      }
    );
    unsubscribers.push(bursariesUnsubscribe);

    // Applications listener
    const applicationsRef = collection(db, 'applications');
    const applicationsUnsubscribe = onSnapshot(
      query(applicationsRef, orderBy('submittedAt', 'desc')),
      (snapshot) => {
        const applications = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        // Calculate application stats
        const applicationStats = {
          totalApplications: applications.length,
          pendingApplications: applications.filter(app => app.status === 'pending').length,
        };

        setStats(prev => ({
          ...prev,
          ...applicationStats
        }));

        // Update recent applications
        const recentApps = applications
          .slice(0, 5)
          .map(app => ({
            ...app,
            amount: formatKES(app.amountRequested || 0)
          }));
        setRecentApplications(recentApps);
      }
    );
    unsubscribers.push(applicationsUnsubscribe);

    return () => unsubscribers.forEach(unsub => unsub());
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch statistics
      const bursariesSnapshot = await getDocs(collection(db, 'bursaries'));
      const applicationsSnapshot = await getDocs(collection(db, 'applications'));
      const applicantsSnapshot = await getDocs(
        query(collection(db, 'users'), where('role', '==', 'applicant'))
      );

      // Calculate statistics
      const bursaries = bursariesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const applications = applicationsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      setStats({
        totalBursaries: bursaries.length,
        activeBursaries: bursaries.filter(b => new Date(b.deadline) > new Date()).length,
        totalApplications: applications.length,
        pendingApplications: applications.filter(a => a.status === 'pending').length,
        totalFunds: bursaries.reduce((acc, curr) => acc + curr.amount, 0),
        allocatedFunds: applications
          .filter(a => a.status === 'approved')
          .reduce((acc, curr) => acc + curr.amountRequested, 0),
        totalApplicants: applicantsSnapshot.size,
      });

      // Get recent applications
      const recentApps = applications
        .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
        .slice(0, 5);
      setRecentApplications(recentApps);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'yellow',
      approved: 'green',
      rejected: 'red',
      'under review': 'blue',
    };
    return colors[status] || 'gray';
  };

  const renderReviewPanel = () => (
    <Card bg={bgColor} borderColor={borderColor}>
      <CardBody>
        <VStack spacing={6} align="stretch">
          <Heading size="md">Application Reviews</Heading>
          
          <Tabs variant="enclosed" colorScheme="blue">
            <TabList>
              <Tab>
                <Icon as={FiFileText} mr={2} />
                Documents
              </Tab>
              <Tab>
                <Icon as={FiBook} mr={2} />
                Academic
              </Tab>
              <Tab>
                <Icon as={FiDollarSign} mr={2} />
                Financial
              </Tab>
            </TabList>

            <TabPanels>
              <TabPanel>
                <ApplicantDocumentReview applicantId={selectedApplicant?.id} />
              </TabPanel>
              <TabPanel>
                <AcademicEligibilityReview applicantId={selectedApplicant?.id} />
              </TabPanel>
              <TabPanel>
                <FinancialAssessmentReview applicantId={selectedApplicant?.id} />
              </TabPanel>
            </TabPanels>
          </Tabs>
        </VStack>
      </CardBody>
    </Card>
  );

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        <Box>
          <Heading size="lg" mb={2}>Admin Dashboard</Heading>
          <Text color="gray.600">Monitor and manage bursary applications</Text>
        </Box>

        {/* Key Statistics */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Total Applicants</StatLabel>
                <StatNumber>{stats.totalApplicants}</StatNumber>
                <StatHelpText>
                  <StatArrow type="increase" />
                  23.36%
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Active Bursaries</StatLabel>
                <StatNumber>{stats.activeBursaries}</StatNumber>
                <StatHelpText>
                  <Icon as={FiAward} mr={2} />
                  Of {stats.totalBursaries} total
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Pending Applications</StatLabel>
                <StatNumber>{stats.pendingApplications}</StatNumber>
                <StatHelpText>
                  <Icon as={FiClock} mr={2} />
                  Require review
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Allocated Funds</StatLabel>
                <StatNumber>{formatKES(stats.allocatedFunds || 0)}</StatNumber>
                <StatHelpText>
                  <StatArrow type="increase" />
                  Of ${formatKES(stats.totalFunds || 0)} total
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </SimpleGrid>

        {/* Main Content */}
        <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
          {/* Recent Applications */}
          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <VStack align="stretch" spacing={4}>
                <Heading size="md">Recent Applications</Heading>
                {recentApplications.map((application) => (
                  <Box
                    key={application.id}
                    p={4}
                    borderWidth="1px"
                    borderRadius="md"
                    _hover={{ bg: hoverBgColor }}
                    cursor="pointer"
                    onClick={() => setSelectedApplicant(application)}
                  >
                    <HStack justify="space-between">
                      <VStack align="start" spacing={1}>
                        <Text fontWeight="medium">{application.applicantName}</Text>
                        <Text fontSize="sm" color="gray.600">
                          {application.bursaryName}
                        </Text>
                      </VStack>
                      <Badge colorScheme={getStatusColor(application.status)}>
                        {application.status}
                      </Badge>
                    </HStack>
                  </Box>
                ))}
                <Button
                  as={Link}
                  to="/admin/applications"
                  variant="ghost"
                  rightIcon={<Icon as={FiFileText} />}
                >
                  View All Applications
                </Button>
              </VStack>
            </CardBody>
          </Card>

          {/* Quick Actions */}
          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <VStack align="stretch" spacing={4}>
                <Heading size="md">Quick Actions</Heading>
                <SimpleGrid columns={2} spacing={4}>
                  <Button
                    as={Link}
                    to="/admin/bursaries/new"
                    leftIcon={<Icon as={FiAward} />}
                    colorScheme="blue"
                  >
                    Create Bursary
                  </Button>
                  <Button
                    as={Link}
                    to="/admin/applications/pending"
                    leftIcon={<Icon as={FiClock} />}
                    colorScheme="yellow"
                  >
                    Review Applications
                  </Button>
                  <Button
                    as={Link}
                    to="/admin/users"
                    leftIcon={<Icon as={FiUsers} />}
                    colorScheme="purple"
                  >
                    Manage Users
                  </Button>
                  <Button
                    as={Link}
                    to="/admin/reports"
                    leftIcon={<Icon as={FiPieChart} />}
                    colorScheme="green"
                  >
                    Generate Reports
                  </Button>
                </SimpleGrid>
              </VStack>
            </CardBody>
          </Card>
        </SimpleGrid>

        {/* Review Panel */}
        {selectedApplicant && renderReviewPanel()}

        {/* Additional Statistics and Charts */}
        <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
          {/* ... existing statistics and charts ... */}
        </SimpleGrid>
      </VStack>
    </Container>
  );
};

export default AdminDashboard; 