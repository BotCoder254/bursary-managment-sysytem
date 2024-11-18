import { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { collection, query, getDocs, updateDoc, doc, where, orderBy, onSnapshot, getDoc } from 'firebase/firestore';
import {
  Container,
  VStack,
  Heading,
  Text,
  Card,
  CardBody,
  SimpleGrid,
  HStack,
  Box,
  Button,
  Icon,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Checkbox,
  Badge,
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
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Progress,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  InputGroup,
  Input,
  InputLeftElement,
  Select,
  Divider,
  List,
  ListItem,
  ListIcon,
  Tooltip,
  Tag,
  TagLabel,
  TagCloseButton,
  Wrap,
  WrapItem,
} from '@chakra-ui/react';
import {
  FiUsers,
  FiCheckCircle,
  FiXCircle,
  FiAlertTriangle,
  FiFilter,
  FiSearch,
  FiChevronDown,
  FiEdit,
  FiDownload,
  FiFileText,
  FiUser,
  FiBook,
  FiDollarSign,
  FiCalendar,
  FiBarChart2,
  FiPieChart,
  FiTrendingUp,
} from 'react-icons/fi';

const ApplicantManagement = () => {
  const [applicants, setApplicants] = useState([]);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    searchTerm: '',
    status: 'all',
    bursaryType: 'all',
  });
  const [activeFilters, setActiveFilters] = useState([]);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  const addFilter = (type, value, label) => {
    if (!activeFilters.some(f => f.type === type && f.value === value)) {
      setActiveFilters(prev => [...prev, { type, value, label }]);
    }
  };

  const removeFilter = (index) => {
    setActiveFilters(prev => {
      const newFilters = [...prev];
      const removedFilter = newFilters[index];
      newFilters.splice(index, 1);

      if (removedFilter.type === 'status') {
        setFilters(prev => ({ ...prev, status: 'all' }));
      } else if (removedFilter.type === 'bursaryType') {
        setFilters(prev => ({ ...prev, bursaryType: 'all' }));
      }

      return newFilters;
    });
  };

  useEffect(() => {
    fetchApplicants();
  }, []);

  const fetchApplicants = async () => {
    try {
      setLoading(true);
      const applicationsRef = collection(db, 'applications');
      const q = query(applicationsRef, orderBy('submittedAt', 'desc'));

      const unsubscribe = onSnapshot(q, async (snapshot) => {
        try {
          const applicantsData = await Promise.all(
            snapshot.docs.map(async (docSnapshot) => {
              const data = docSnapshot.data();

              // Fetch user details
              const userRef = doc(db, 'users', data.userId);
              const userDoc = await getDoc(userRef);
              const userData = userDoc.exists() ? userDoc.data() : null;

              // Fetch user profile
              const profileRef = doc(db, 'profiles', data.userId);
              const profileDoc = await getDoc(profileRef);
              const profileData = profileDoc.exists() ? profileDoc.data() : null;

              // Fetch bursary details
              const bursaryRef = doc(db, 'bursaries', data.bursaryId);
              const bursaryDoc = await getDoc(bursaryRef);
              const bursaryData = bursaryDoc.exists() ? bursaryDoc.data() : null;

              return {
                id: docSnapshot.id,
                ...data,
                user: {
                  ...userData,
                  profile: profileData
                },
                bursary: bursaryData,
                submittedAt: data.submittedAt ? new Date(data.submittedAt) : null,
                reviewedAt: data.reviewedAt ? new Date(data.reviewedAt) : null,
                updatedAt: data.updatedAt ? new Date(data.updatedAt) : null,
              };
            })
          );

          // Filter out applications with missing data
          const validApplicants = applicantsData.filter(
            app => app.user && app.bursary
          );

          setApplicants(validApplicants);
        } catch (error) {
          console.error('Error processing applicants:', error);
          toast({
            title: 'Error processing applicants',
            description: error.message,
            status: 'error',
            duration: 5000,
          });
        }
        setLoading(false);
      });

      return () => unsubscribe();
    } catch (error) {
      console.error('Error fetching applicants:', error);
      toast({
        title: 'Error loading applicants',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (applicantId, status) => {
    try {
      const applicantRef = doc(db, 'applications', applicantId);
      await updateDoc(applicantRef, {
        status,
        updatedAt: new Date().toISOString(),
      });

      toast({
        title: 'Status updated successfully',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Error updating status',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
  };

  const filteredApplicants = applicants.filter(applicant => {
    const matchesSearch = 
      applicant.user?.fullName?.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
      applicant.user?.email?.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
      applicant.bursary?.name?.toLowerCase().includes(filters.searchTerm.toLowerCase());
    
    const matchesStatus = filters.status === 'all' || applicant.status === filters.status;
    const matchesBursaryType = filters.bursaryType === 'all' || applicant.bursary?.field === filters.bursaryType;
    
    return matchesSearch && matchesStatus && matchesBursaryType;
  });

  const renderApplicantDetails = (applicant) => (
    <Tabs isFitted>
      <TabList>
        <Tab><Icon as={FiUser} mr={2} /> Profile</Tab>
        <Tab><Icon as={FiBook} mr={2} /> Academic</Tab>
        <Tab><Icon as={FiDollarSign} mr={2} /> Financial</Tab>
        <Tab><Icon as={FiBarChart2} mr={2} /> Metrics</Tab>
      </TabList>

      <TabPanels>
        <TabPanel>
          <SimpleGrid columns={2} spacing={4}>
            <Box>
              <Text fontWeight="bold">Full Name</Text>
              <Text>{applicant.user?.fullName}</Text>
            </Box>
            <Box>
              <Text fontWeight="bold">Student ID</Text>
              <Text>{applicant.user?.studentId}</Text>
            </Box>
            <Box>
              <Text fontWeight="bold">Email</Text>
              <Text>{applicant.user?.email}</Text>
            </Box>
            <Box>
              <Text fontWeight="bold">Phone</Text>
              <Text>{applicant.user?.phone}</Text>
            </Box>
          </SimpleGrid>
        </TabPanel>

        <TabPanel>
          <VStack align="stretch" spacing={4}>
            <Box>
              <Text fontWeight="bold">GPA</Text>
              <Progress
                value={(parseFloat(applicant.user?.profile?.academic?.gpa) / 4) * 100}
                colorScheme="green"
                hasStripe
              />
              <Text mt={1}>{applicant.user?.profile?.academic?.gpa} / 4.0</Text>
            </Box>
            <Box>
              <Text fontWeight="bold">Course</Text>
              <Text>{applicant.user?.profile?.academic?.course}</Text>
            </Box>
            <Box>
              <Text fontWeight="bold">Year of Study</Text>
              <Text>{applicant.user?.profile?.academic?.yearOfStudy}</Text>
            </Box>
          </VStack>
        </TabPanel>

        <TabPanel>
          <SimpleGrid columns={2} spacing={4}>
            <Stat>
              <StatLabel>Monthly Income</StatLabel>
              <StatNumber>${applicant.user?.profile?.financial?.monthlyIncome}</StatNumber>
            </Stat>
            <Stat>
              <StatLabel>Monthly Expenses</StatLabel>
              <StatNumber>${applicant.user?.profile?.financial?.monthlyExpenses}</StatNumber>
            </Stat>
            <Box>
              <Text fontWeight="bold">Financial Need Statement</Text>
              <Text>{applicant.user?.profile?.financial?.financialNeed}</Text>
            </Box>
          </SimpleGrid>
        </TabPanel>

        <TabPanel>
          <VStack spacing={4} align="stretch">
            <Card>
              <CardBody>
                <Heading size="sm" mb={4}>Application History</Heading>
                <SimpleGrid columns={3} spacing={4}>
                  <Stat>
                    <StatLabel>Total Applications</StatLabel>
                    <StatNumber>{applicant.user?.profile?.applications?.length || 0}</StatNumber>
                  </Stat>
                  <Stat>
                    <StatLabel>Success Rate</StatLabel>
                    <StatNumber>
                      {((applicant.user?.profile?.applications?.filter(a => a.status === 'approved').length || 0) /
                        (applicant.user?.profile?.applications?.length || 1) * 100).toFixed(1)}%
                    </StatNumber>
                  </Stat>
                  <Stat>
                    <StatLabel>Average Response Time</StatLabel>
                    <StatNumber>3.2 days</StatNumber>
                  </Stat>
                </SimpleGrid>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <Heading size="sm" mb={4}>Document Completion</Heading>
                <Progress
                  value={
                    (Object.values(applicant.user?.profile?.documents || {}).filter(Boolean).length /
                    Object.keys(applicant.user?.profile?.documents || {}).length) * 100
                  }
                  size="lg"
                  colorScheme="blue"
                  hasStripe
                />
              </CardBody>
            </Card>
          </VStack>
        </TabPanel>
      </TabPanels>
    </Tabs>
  );

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        <Box>
          <Heading size="lg" mb={2}>Applicant Management</Heading>
          <Text color="gray.600">Review and manage bursary applications</Text>
        </Box>

        {/* Stats Overview */}
        <SimpleGrid columns={{ base: 1, md: 4 }} spacing={6}>
          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Total Applicants</StatLabel>
                <StatNumber>{applicants.length}</StatNumber>
                <StatHelpText>
                  <Icon as={FiUsers} mr={2} />
                  All applications
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Pending Review</StatLabel>
                <StatNumber>{filteredApplicants.filter(a => a.status === 'pending').length}</StatNumber>
                <StatHelpText color="yellow.500">
                  <Icon as={FiAlertTriangle} mr={2} />
                  Awaiting review
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Approved</StatLabel>
                <StatNumber>{filteredApplicants.filter(a => a.status === 'approved').length}</StatNumber>
                <StatHelpText color="green.500">
                  <Icon as={FiCheckCircle} mr={2} />
                  Successful
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Rejected</StatLabel>
                <StatNumber>{filteredApplicants.filter(a => a.status === 'rejected').length}</StatNumber>
                <StatHelpText color="red.500">
                  <Icon as={FiXCircle} mr={2} />
                  Unsuccessful
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </SimpleGrid>

        {/* Filters */}
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <VStack spacing={4}>
              <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4} w="100%">
                <InputGroup>
                  <InputLeftElement children={<FiSearch color="gray.500" />} />
                  <Input
                    placeholder="Search applicants..."
                    value={filters.searchTerm}
                    onChange={(e) => setFilters({ ...filters, searchTerm: e.target.value })}
                  />
                </InputGroup>

                <Select
                  value={filters.status}
                  onChange={(e) => {
                    setFilters({ ...filters, status: e.target.value });
                    if (e.target.value !== 'all') {
                      addFilter('status', e.target.value, `Status: ${e.target.value}`);
                    }
                  }}
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </Select>

                <Select
                  value={filters.bursaryType}
                  onChange={(e) => {
                    setFilters({ ...filters, bursaryType: e.target.value });
                    if (e.target.value !== 'all') {
                      addFilter('bursaryType', e.target.value, `Type: ${e.target.value}`);
                    }
                  }}
                >
                  <option value="all">All Types</option>
                  <option value="undergraduate">Undergraduate</option>
                  <option value="postgraduate">Postgraduate</option>
                  <option value="diploma">Diploma</option>
                </Select>
              </SimpleGrid>

              {activeFilters.length > 0 && (
                <Wrap>
                  {activeFilters.map((filter, index) => (
                    <WrapItem key={index}>
                      <Tag
                        size="md"
                        borderRadius="full"
                        variant="subtle"
                        colorScheme="blue"
                      >
                        <TagLabel>{filter.label}</TagLabel>
                        <TagCloseButton onClick={() => removeFilter(index)} />
                      </Tag>
                    </WrapItem>
                  ))}
                </Wrap>
              )}
            </VStack>
          </CardBody>
        </Card>

        {/* Applicants Table */}
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <Table variant="simple">
              <Thead>
                <Tr>
                  <Th>Applicant</Th>
                  <Th>Bursary</Th>
                  <Th>GPA</Th>
                  <Th>Status</Th>
                  <Th>Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {filteredApplicants.map((applicant) => (
                  <Tr key={applicant.id}>
                    <Td>
                      <VStack align="start" spacing={1}>
                        <Text fontWeight="medium">{applicant.user?.fullName}</Text>
                        <Text fontSize="sm" color="gray.600">
                          ID: {applicant.user?.studentId}
                        </Text>
                      </VStack>
                    </Td>
                    <Td>{applicant.bursary?.name}</Td>
                    <Td>
                      <HStack>
                        <Progress
                          value={(parseFloat(applicant.user?.profile?.academic?.gpa) / 4) * 100}
                          colorScheme="green"
                          size="sm"
                          width="100px"
                        />
                        <Text>{applicant.user?.profile?.academic?.gpa}</Text>
                      </HStack>
                    </Td>
                    <Td>
                      <Badge
                        colorScheme={
                          applicant.status === 'approved' ? 'green' :
                          applicant.status === 'rejected' ? 'red' :
                          'yellow'
                        }
                      >
                        {applicant.status}
                      </Badge>
                    </Td>
                    <Td>
                      <Button
                        size="sm"
                        leftIcon={<FiFileText />}
                        onClick={() => {
                          setSelectedApplicant(applicant);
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
          </CardBody>
        </Card>
      </VStack>

      {/* Applicant Details Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent maxW="4xl">
          <ModalHeader>
            <HStack justify="space-between">
              <Text>Applicant Details</Text>
              <Badge
                colorScheme={
                  selectedApplicant?.status === 'approved' ? 'green' :
                  selectedApplicant?.status === 'rejected' ? 'red' :
                  'yellow'
                }
              >
                {selectedApplicant?.status}
              </Badge>
            </HStack>
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedApplicant && renderApplicantDetails(selectedApplicant)}
          </ModalBody>
          <ModalFooter>
            <HStack spacing={4}>
              <Button
                colorScheme="green"
                leftIcon={<FiCheckCircle />}
                onClick={() => handleStatusUpdate(selectedApplicant.id, 'approved')}
              >
                Approve
              </Button>
              <Button
                colorScheme="red"
                leftIcon={<FiXCircle />}
                onClick={() => handleStatusUpdate(selectedApplicant.id, 'rejected')}
              >
                Reject
              </Button>
              <Button variant="ghost" onClick={onClose}>
                Close
              </Button>
            </HStack>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default ApplicantManagement; 