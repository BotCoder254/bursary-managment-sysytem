import { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { collection, query, getDocs, updateDoc, doc, getDoc } from 'firebase/firestore';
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
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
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
  SimpleGrid,
  List,
  ListItem,
  ListIcon,
  Divider,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  Progress,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
} from '@chakra-ui/react';
import {
  FiUser,
  FiSearch,
  FiFilter,
  FiEdit2,
  FiTrash2,
  FiCheckCircle,
  FiXCircle,
  FiBook,
  FiDollarSign,
  FiFile,
  FiDownload,
  FiEye,
} from 'react-icons/fi';

const UserProfileManagement = () => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const usersRef = collection(db, 'users');
      const querySnapshot = await getDocs(usersRef);
      
      const usersData = await Promise.all(
        querySnapshot.docs.map(async (doc) => {
          const userData = doc.data();
          
          // Fetch additional profile data
          const profileRef = doc(db, 'profiles', doc.id);
          const profileSnap = await getDoc(profileRef);
          const profileData = profileSnap.exists() ? profileSnap.data() : null;

          return {
            id: doc.id,
            ...userData,
            profile: profileData,
          };
        })
      );
      
      setUsers(usersData);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: 'Error fetching users',
        status: 'error',
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (userId) => {
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        
        // Fetch all related documents
        const [profileDoc, academicDoc, financialDoc] = await Promise.all([
          getDoc(doc(db, 'profiles', userId)),
          getDoc(doc(db, 'academic', userId)),
          getDoc(doc(db, 'financial', userId)),
        ]);

        setSelectedUser({
          id: userId,
          ...userData,
          profile: profileDoc.exists() ? profileDoc.data() : null,
          academic: academicDoc.exists() ? academicDoc.data() : null,
          financial: financialDoc.exists() ? financialDoc.data() : null,
        });
        onOpen();
      }
    } catch (error) {
      toast({
        title: 'Error fetching user details',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
  };

  const renderUserDetails = () => {
    if (!selectedUser) return null;

    return (
      <Tabs>
        <TabList>
          <Tab>Personal Info</Tab>
          <Tab>Academic History</Tab>
          <Tab>Financial Details</Tab>
          <Tab>Documents</Tab>
        </TabList>

        <TabPanels>
          {/* Personal Information */}
          <TabPanel>
            <SimpleGrid columns={2} spacing={4}>
              <Stat>
                <StatLabel>Full Name</StatLabel>
                <StatNumber>{selectedUser.profile?.fullName}</StatNumber>
              </Stat>
              <Stat>
                <StatLabel>Email</StatLabel>
                <StatNumber>{selectedUser.email}</StatNumber>
              </Stat>
              <Stat>
                <StatLabel>Phone</StatLabel>
                <StatNumber>{selectedUser.profile?.phone}</StatNumber>
              </Stat>
              <Stat>
                <StatLabel>ID Number</StatLabel>
                <StatNumber>{selectedUser.profile?.idNumber}</StatNumber>
              </Stat>
            </SimpleGrid>
          </TabPanel>

          {/* Academic History */}
          <TabPanel>
            <VStack align="stretch" spacing={4}>
              <Card>
                <CardBody>
                  <Heading size="sm" mb={4}>KCPE Results</Heading>
                  <SimpleGrid columns={2} spacing={4}>
                    <Text><strong>School:</strong> {selectedUser.academic?.kcpeSchool}</Text>
                    <Text><strong>Year:</strong> {selectedUser.academic?.kcpeYear}</Text>
                    <Text><strong>Marks:</strong> {selectedUser.academic?.kcpeMarks}</Text>
                  </SimpleGrid>
                </CardBody>
              </Card>

              <Card>
                <CardBody>
                  <Heading size="sm" mb={4}>KCSE Results</Heading>
                  <SimpleGrid columns={2} spacing={4}>
                    <Text><strong>School:</strong> {selectedUser.academic?.kcseSchool}</Text>
                    <Text><strong>Year:</strong> {selectedUser.academic?.kcseYear}</Text>
                    <Text><strong>Grade:</strong> {selectedUser.academic?.kcseGrade}</Text>
                  </SimpleGrid>
                </CardBody>
              </Card>

              <Card>
                <CardBody>
                  <Heading size="sm" mb={4}>Current Education</Heading>
                  <SimpleGrid columns={2} spacing={4}>
                    <Text><strong>Institution:</strong> {selectedUser.academic?.institution}</Text>
                    <Text><strong>Course:</strong> {selectedUser.academic?.course}</Text>
                    <Text><strong>Year of Study:</strong> {selectedUser.academic?.yearOfStudy}</Text>
                    <Text><strong>Current GPA:</strong> {selectedUser.academic?.currentGPA}</Text>
                  </SimpleGrid>
                </CardBody>
              </Card>
            </VStack>
          </TabPanel>

          {/* Financial Details */}
          <TabPanel>
            <VStack align="stretch" spacing={4}>
              <Card>
                <CardBody>
                  <Heading size="sm" mb={4}>Household Information</Heading>
                  <SimpleGrid columns={2} spacing={4}>
                    <Text><strong>Monthly Income:</strong> {selectedUser.financial?.monthlyIncome}</Text>
                    <Text><strong>Number of Dependents:</strong> {selectedUser.financial?.dependents}</Text>
                    <Text><strong>Primary Provider:</strong> {selectedUser.financial?.primaryProvider}</Text>
                    <Text><strong>Living Arrangement:</strong> {selectedUser.financial?.livingArrangement}</Text>
                  </SimpleGrid>
                </CardBody>
              </Card>

              <Card>
                <CardBody>
                  <Heading size="sm" mb={4}>Financial Need Assessment</Heading>
                  <SimpleGrid columns={2} spacing={4}>
                    <Text><strong>Monthly Expenses:</strong> {selectedUser.financial?.monthlyExpenses}</Text>
                    <Text><strong>Other Support:</strong> {selectedUser.financial?.otherSupport}</Text>
                  </SimpleGrid>
                </CardBody>
              </Card>
            </VStack>
          </TabPanel>

          {/* Documents */}
          <TabPanel>
            <VStack align="stretch" spacing={4}>
              {Object.entries(selectedUser.profile?.documents || {}).map(([docType, url]) => (
                <Card key={docType}>
                  <CardBody>
                    <HStack justify="space-between">
                      <Text>{docType.replace(/([A-Z])/g, ' $1').trim()}</Text>
                      <HStack>
                        <Button
                          size="sm"
                          leftIcon={<FiEye />}
                          onClick={() => window.open(url)}
                        >
                          View
                        </Button>
                        <Button
                          size="sm"
                          leftIcon={<FiDownload />}
                          onClick={() => window.open(url)}
                        >
                          Download
                        </Button>
                      </HStack>
                    </HStack>
                  </CardBody>
                </Card>
              ))}
            </VStack>
          </TabPanel>
        </TabPanels>
      </Tabs>
    );
  };

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        <HStack justify="space-between">
          <Heading size="lg">User Management</Heading>
          <HStack>
            <InputGroup maxW="300px">
              <InputLeftElement children={<FiSearch />} />
              <Input
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
            <Select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              maxW="200px"
            >
              <option value="all">All Users</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="suspended">Suspended</option>
            </Select>
          </HStack>
        </HStack>

        <Card>
          <CardBody>
            <Table variant="simple">
              <Thead>
                <Tr>
                  <Th>User</Th>
                  <Th>Role</Th>
                  <Th>Status</Th>
                  <Th>Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {users.map((user) => (
                  <Tr key={user.id}>
                    <Td>
                      <VStack align="start" spacing={1}>
                        <Text fontWeight="medium">{user.profile?.fullName || user.email}</Text>
                        <Text fontSize="sm" color="gray.600">{user.email}</Text>
                      </VStack>
                    </Td>
                    <Td>
                      <Badge colorScheme={user.role === 'admin' ? 'purple' : 'blue'}>
                        {user.role}
                      </Badge>
                    </Td>
                    <Td>
                      <Badge
                        colorScheme={
                          user.status === 'active' ? 'green' :
                          user.status === 'pending' ? 'yellow' :
                          'red'
                        }
                      >
                        {user.status}
                      </Badge>
                    </Td>
                    <Td>
                      <HStack spacing={2}>
                        <Button
                          size="sm"
                          leftIcon={<FiEye />}
                          onClick={() => handleViewDetails(user.id)}
                        >
                          View Details
                        </Button>
                      </HStack>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </CardBody>
        </Card>

        {/* User Details Modal */}
        <Modal isOpen={isOpen} onClose={onClose} size="xl">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>User Details</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              {renderUserDetails()}
            </ModalBody>
            <ModalFooter>
              <Button onClick={onClose}>Close</Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </VStack>
    </Container>
  );
};

export default UserProfileManagement; 