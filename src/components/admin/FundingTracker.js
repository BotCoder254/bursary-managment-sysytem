import { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { collection, query, getDocs } from 'firebase/firestore';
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
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Progress,
  Select,
  Button,
  Icon,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  useColorModeValue,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Tooltip,
  CircularProgress,
  CircularProgressLabel,
} from '@chakra-ui/react';
import {
  FiDollarSign,
  FiTrendingUp,
  FiTrendingDown,
  FiPieChart,
  FiCalendar,
  FiUsers,
  FiActivity,
  FiBarChart2,
  FiDownload,
} from 'react-icons/fi';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartTooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  ResponsiveContainer,
} from 'recharts';

const FundingTracker = () => {
  const [fundingData, setFundingData] = useState({
    totalBudget: 0,
    allocatedFunds: 0,
    pendingAllocations: 0,
    disbursedFunds: 0,
  });
  const [fundingCycles, setFundingCycles] = useState([]);
  const [selectedCycle, setSelectedCycle] = useState('all');
  const [loading, setLoading] = useState(true);

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const textColor = useColorModeValue('gray.600', 'gray.400');

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  useEffect(() => {
    fetchFundingData();
  }, []);

  const fetchFundingData = async () => {
    try {
      // Fetch funding data from Firestore
      const querySnapshot = await getDocs(collection(db, 'funding'));
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Calculate totals
      const totalBudget = data.reduce((acc, curr) => acc + curr.budget, 0);
      const allocatedFunds = data.reduce((acc, curr) => acc + curr.allocated, 0);
      const disbursedFunds = data.reduce((acc, curr) => acc + curr.disbursed, 0);
      const pendingAllocations = data.reduce((acc, curr) => acc + curr.pending, 0);

      setFundingData({
        totalBudget,
        allocatedFunds,
        disbursedFunds,
        pendingAllocations,
      });

      setFundingCycles(data);
    } catch (error) {
      console.error('Error fetching funding data:', error);
    } finally {
      setLoading(false);
    }
  };

  const distributionData = [
    { name: 'Allocated', value: fundingData.allocatedFunds },
    { name: 'Pending', value: fundingData.pendingAllocations },
    { name: 'Available', value: fundingData.totalBudget - fundingData.allocatedFunds - fundingData.pendingAllocations },
  ];

  const monthlyTrendData = [
    { name: 'Jan', allocated: 4000, disbursed: 2400 },
    { name: 'Feb', allocated: 3000, disbursed: 1398 },
    { name: 'Mar', allocated: 2000, disbursed: 9800 },
    { name: 'Apr', allocated: 2780, disbursed: 3908 },
    { name: 'May', allocated: 1890, disbursed: 4800 },
    { name: 'Jun', allocated: 2390, disbursed: 3800 },
  ];

  const categoryDistribution = [
    { name: 'Engineering', amount: 12000 },
    { name: 'Medicine', amount: 8000 },
    { name: 'Business', amount: 5000 },
    { name: 'Arts', amount: 3000 },
    { name: 'Science', amount: 7000 },
  ];

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        <Box>
          <Heading size="lg" mb={2}>Funding Tracker</Heading>
          <Text color={textColor}>Monitor and analyze bursary fund allocation</Text>
        </Box>

        {/* Overview Stats */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Total Budget</StatLabel>
                <StatNumber>${fundingData.totalBudget.toLocaleString()}</StatNumber>
                <StatHelpText>
                  <HStack>
                    <Icon as={FiDollarSign} color="green.500" />
                    <Text>Available Funds</Text>
                  </HStack>
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Allocated Funds</StatLabel>
                <StatNumber>${fundingData.allocatedFunds.toLocaleString()}</StatNumber>
                <StatHelpText>
                  <HStack>
                    <Icon as={FiTrendingUp} color="blue.500" />
                    <Text>{((fundingData.allocatedFunds / fundingData.totalBudget) * 100).toFixed(1)}% of budget</Text>
                  </HStack>
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Disbursed Funds</StatLabel>
                <StatNumber>${fundingData.disbursedFunds.toLocaleString()}</StatNumber>
                <StatHelpText>
                  <HStack>
                    <Icon as={FiActivity} color="purple.500" />
                    <Text>{((fundingData.disbursedFunds / fundingData.allocatedFunds) * 100).toFixed(1)}% of allocated</Text>
                  </HStack>
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Pending Allocations</StatLabel>
                <StatNumber>${fundingData.pendingAllocations.toLocaleString()}</StatNumber>
                <StatHelpText>
                  <HStack>
                    <Icon as={FiTrendingDown} color="orange.500" />
                    <Text>Awaiting Approval</Text>
                  </HStack>
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </SimpleGrid>

        {/* Budget Progress */}
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <VStack spacing={4} align="stretch">
              <HStack justify="space-between">
                <Box>
                  <Heading size="md">Budget Utilization</Heading>
                  <Text color={textColor}>Overall fund allocation progress</Text>
                </Box>
                <Select
                  maxW="200px"
                  value={selectedCycle}
                  onChange={(e) => setSelectedCycle(e.target.value)}
                >
                  <option value="all">All Cycles</option>
                  {fundingCycles.map(cycle => (
                    <option key={cycle.id} value={cycle.id}>
                      {cycle.name}
                    </option>
                  ))}
                </Select>
              </HStack>

              <Progress
                value={(fundingData.allocatedFunds / fundingData.totalBudget) * 100}
                size="lg"
                colorScheme="blue"
                hasStripe
              />

              <SimpleGrid columns={3} spacing={4}>
                <Box>
                  <Text color={textColor}>Total Budget</Text>
                  <Text fontWeight="bold">${fundingData.totalBudget.toLocaleString()}</Text>
                </Box>
                <Box>
                  <Text color={textColor}>Allocated</Text>
                  <Text fontWeight="bold">${fundingData.allocatedFunds.toLocaleString()}</Text>
                </Box>
                <Box>
                  <Text color={textColor}>Remaining</Text>
                  <Text fontWeight="bold">
                    ${(fundingData.totalBudget - fundingData.allocatedFunds).toLocaleString()}
                  </Text>
                </Box>
              </SimpleGrid>
            </VStack>
          </CardBody>
        </Card>

        {/* Analytics Tabs */}
        <Tabs>
          <TabList>
            <Tab><Icon as={FiBarChart2} mr={2} /> Distribution</Tab>
            <Tab><Icon as={FiTrendingUp} mr={2} /> Trends</Tab>
            <Tab><Icon as={FiPieChart} mr={2} /> Categories</Tab>
          </TabList>

          <TabPanels>
            <TabPanel>
              <Card bg={bgColor} borderColor={borderColor}>
                <CardBody>
                  <VStack spacing={6}>
                    <Heading size="md">Fund Distribution</Heading>
                    <Box w="100%" h="400px">
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie
                            data={distributionData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={150}
                            label
                          >
                            {distributionData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <RechartTooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </Box>
                  </VStack>
                </CardBody>
              </Card>
            </TabPanel>

            <TabPanel>
              <Card bg={bgColor} borderColor={borderColor}>
                <CardBody>
                  <VStack spacing={6}>
                    <Heading size="md">Monthly Trends</Heading>
                    <Box w="100%" h="400px">
                      <ResponsiveContainer>
                        <LineChart data={monthlyTrendData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <RechartTooltip />
                          <Legend />
                          <Line type="monotone" dataKey="allocated" stroke="#8884d8" />
                          <Line type="monotone" dataKey="disbursed" stroke="#82ca9d" />
                        </LineChart>
                      </ResponsiveContainer>
                    </Box>
                  </VStack>
                </CardBody>
              </Card>
            </TabPanel>

            <TabPanel>
              <Card bg={bgColor} borderColor={borderColor}>
                <CardBody>
                  <VStack spacing={6}>
                    <Heading size="md">Category Distribution</Heading>
                    <Box w="100%" h="400px">
                      <ResponsiveContainer>
                        <BarChart data={categoryDistribution}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <RechartTooltip />
                          <Legend />
                          <Bar dataKey="amount" fill="#8884d8" />
                        </BarChart>
                      </ResponsiveContainer>
                    </Box>
                  </VStack>
                </CardBody>
              </Card>
            </TabPanel>
          </TabPanels>
        </Tabs>

        {/* Funding Cycles Table */}
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <VStack spacing={4} align="stretch">
              <HStack justify="space-between">
                <Heading size="md">Funding Cycles</Heading>
                <Button leftIcon={<FiDownload />} variant="outline">
                  Export Report
                </Button>
              </HStack>

              <Table variant="simple">
                <Thead>
                  <Tr>
                    <Th>Cycle Name</Th>
                    <Th>Start Date</Th>
                    <Th>End Date</Th>
                    <Th>Budget</Th>
                    <Th>Allocated</Th>
                    <Th>Status</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {fundingCycles.map((cycle) => (
                    <Tr key={cycle.id}>
                      <Td>{cycle.name}</Td>
                      <Td>{new Date(cycle.startDate).toLocaleDateString()}</Td>
                      <Td>{new Date(cycle.endDate).toLocaleDateString()}</Td>
                      <Td>${cycle.budget.toLocaleString()}</Td>
                      <Td>${cycle.allocated.toLocaleString()}</Td>
                      <Td>
                        <Badge
                          colorScheme={
                            cycle.status === 'active' ? 'green' :
                            cycle.status === 'upcoming' ? 'blue' :
                            'gray'
                          }
                        >
                          {cycle.status}
                        </Badge>
                      </Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </VStack>
          </CardBody>
        </Card>
      </VStack>
    </Container>
  );
};

export default FundingTracker; 