import { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { collection, query, getDocs, where } from 'firebase/firestore';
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
  Button,
  Icon,
  useColorModeValue,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Select,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  Tooltip,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
} from '@chakra-ui/react';
import {
  FiDollarSign,
  FiTrendingUp,
  FiTrendingDown,
  FiPieChart,
  FiBarChart2,
  FiDownload,
  FiCalendar,
  FiUsers,
  FiAlertTriangle,
  FiMoreVertical,
  FiCheckCircle,
  FiClock,
} from 'react-icons/fi';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartTooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';

const FundingManagement = () => {
  const [fundingData, setFundingData] = useState({
    totalBudget: 0,
    allocatedFunds: 0,
    remainingFunds: 0,
    pendingAllocations: 0,
  });
  const [bursaryFunds, setBursaryFunds] = useState([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  useEffect(() => {
    fetchFundingData();
  }, [selectedYear]);

  const fetchFundingData = async () => {
    try {
      // Fetch funding data
      const querySnapshot = await getDocs(
        query(collection(db, 'bursaries'), where('year', '==', selectedYear))
      );
      
      const bursaries = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Calculate totals
      const totalBudget = bursaries.reduce((acc, curr) => acc + curr.budget, 0);
      const allocatedFunds = bursaries.reduce((acc, curr) => acc + curr.allocated, 0);
      const pendingAllocations = bursaries.reduce((acc, curr) => acc + curr.pending, 0);
      const remainingFunds = totalBudget - allocatedFunds - pendingAllocations;

      setFundingData({
        totalBudget,
        allocatedFunds,
        remainingFunds,
        pendingAllocations,
      });

      setBursaryFunds(bursaries);
    } catch (error) {
      console.error('Error fetching funding data:', error);
    } finally {
      setLoading(false);
    }
  };

  const monthlyTrendData = [
    { month: 'Jan', allocated: 45000, applications: 25 },
    { month: 'Feb', allocated: 52000, applications: 30 },
    { month: 'Mar', allocated: 48000, applications: 28 },
    { month: 'Apr', allocated: 51000, applications: 32 },
    { month: 'May', allocated: 40000, applications: 20 },
    { month: 'Jun', allocated: 55000, applications: 35 },
  ];

  const forecastData = [
    { month: 'Jul', forecast: 58000, lower: 52000, upper: 64000 },
    { month: 'Aug', forecast: 62000, lower: 55000, upper: 69000 },
    { month: 'Sep', forecast: 65000, lower: 57000, upper: 73000 },
    { month: 'Oct', forecast: 70000, lower: 61000, upper: 79000 },
    { month: 'Nov', forecast: 75000, lower: 65000, upper: 85000 },
    { month: 'Dec', forecast: 80000, lower: 69000, upper: 91000 },
  ];

  const demographicData = [
    { name: 'Engineering', value: 35 },
    { name: 'Medicine', value: 25 },
    { name: 'Business', value: 20 },
    { name: 'Science', value: 15 },
    { name: 'Arts', value: 5 },
  ];

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        <HStack justify="space-between">
          <Box>
            <Heading size="lg" mb={2}>Funding Management</Heading>
            <Text color="gray.600">Track and analyze bursary fund allocation</Text>
          </Box>
          <Select
            maxW="200px"
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
          >
            {[2023, 2024, 2025].map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </Select>
        </HStack>

        {/* Overview Stats */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Total Budget</StatLabel>
                <StatNumber>${fundingData.totalBudget.toLocaleString()}</StatNumber>
                <StatHelpText>
                  <Icon as={FiDollarSign} mr={2} />
                  Available Funds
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
                    <Icon as={FiTrendingUp} color="green.500" />
                    <Text>{((fundingData.allocatedFunds / fundingData.totalBudget) * 100).toFixed(1)}% of budget</Text>
                  </HStack>
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Remaining Funds</StatLabel>
                <StatNumber>${fundingData.remainingFunds.toLocaleString()}</StatNumber>
                <StatHelpText>
                  <Icon as={FiDollarSign} mr={2} />
                  Available for allocation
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
                  <Icon as={FiClock} mr={2} />
                  Awaiting approval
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
                <Heading size="md">Budget Utilization</Heading>
                <Badge colorScheme="green" p={2} borderRadius="full">
                  ${fundingData.remainingFunds.toLocaleString()} Available
                </Badge>
              </HStack>

              <Progress
                value={(fundingData.allocatedFunds / fundingData.totalBudget) * 100}
                size="lg"
                colorScheme="blue"
                hasStripe
              />

              <SimpleGrid columns={3} spacing={4}>
                <Box>
                  <Text color="gray.600">Total Budget</Text>
                  <Text fontWeight="bold">${fundingData.totalBudget.toLocaleString()}</Text>
                </Box>
                <Box>
                  <Text color="gray.600">Allocated</Text>
                  <Text fontWeight="bold">${fundingData.allocatedFunds.toLocaleString()}</Text>
                </Box>
                <Box>
                  <Text color="gray.600">Remaining</Text>
                  <Text fontWeight="bold">${fundingData.remainingFunds.toLocaleString()}</Text>
                </Box>
              </SimpleGrid>
            </VStack>
          </CardBody>
        </Card>

        {/* Analytics Tabs */}
        <Tabs>
          <TabList>
            <Tab><Icon as={FiBarChart2} mr={2} /> Monthly Trends</Tab>
            <Tab><Icon as={FiTrendingUp} mr={2} /> Forecasting</Tab>
            <Tab><Icon as={FiPieChart} mr={2} /> Demographics</Tab>
          </TabList>

          <TabPanels>
            {/* Monthly Trends */}
            <TabPanel>
              <Card bg={bgColor} borderColor={borderColor}>
                <CardBody>
                  <VStack spacing={6}>
                    <Heading size="md">Monthly Allocation Trends</Heading>
                    <Box w="100%" h="400px">
                      <ResponsiveContainer>
                        <BarChart data={monthlyTrendData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis yAxisId="left" />
                          <YAxis yAxisId="right" orientation="right" />
                          <RechartTooltip />
                          <Legend />
                          <Bar yAxisId="left" dataKey="allocated" fill="#8884d8" name="Allocated Funds ($)" />
                          <Bar yAxisId="right" dataKey="applications" fill="#82ca9d" name="Applications" />
                        </BarChart>
                      </ResponsiveContainer>
                    </Box>
                  </VStack>
                </CardBody>
              </Card>
            </TabPanel>

            {/* Forecasting */}
            <TabPanel>
              <Card bg={bgColor} borderColor={borderColor}>
                <CardBody>
                  <VStack spacing={6}>
                    <Heading size="md">Fund Allocation Forecast</Heading>
                    <Box w="100%" h="400px">
                      <ResponsiveContainer>
                        <AreaChart data={forecastData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis />
                          <RechartTooltip />
                          <Legend />
                          <Area
                            type="monotone"
                            dataKey="upper"
                            stroke="none"
                            fill="#8884d8"
                            fillOpacity={0.2}
                            name="Upper Bound"
                          />
                          <Area
                            type="monotone"
                            dataKey="forecast"
                            stroke="#8884d8"
                            fill="#8884d8"
                            fillOpacity={0.6}
                            name="Forecast"
                          />
                          <Area
                            type="monotone"
                            dataKey="lower"
                            stroke="none"
                            fill="#8884d8"
                            fillOpacity={0.2}
                            name="Lower Bound"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </Box>
                  </VStack>
                </CardBody>
              </Card>
            </TabPanel>

            {/* Demographics */}
            <TabPanel>
              <Card bg={bgColor} borderColor={borderColor}>
                <CardBody>
                  <VStack spacing={6}>
                    <Heading size="md">Fund Distribution by Field</Heading>
                    <Box w="100%" h="400px">
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie
                            data={demographicData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={150}
                            label
                          >
                            {demographicData.map((entry, index) => (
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
          </TabPanels>
        </Tabs>

        {/* Bursary Funds Table */}
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <VStack spacing={4} align="stretch">
              <HStack justify="space-between">
                <Heading size="md">Bursary Fund Details</Heading>
                <Button leftIcon={<FiDownload />} variant="outline">
                  Export Report
                </Button>
              </HStack>

              <Table variant="simple">
                <Thead>
                  <Tr>
                    <Th>Bursary Name</Th>
                    <Th>Total Budget</Th>
                    <Th>Allocated</Th>
                    <Th>Remaining</Th>
                    <Th>Status</Th>
                    <Th>Actions</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {bursaryFunds.map((fund) => (
                    <Tr key={fund.id}>
                      <Td>{fund.name}</Td>
                      <Td>${fund.budget.toLocaleString()}</Td>
                      <Td>${fund.allocated.toLocaleString()}</Td>
                      <Td>${(fund.budget - fund.allocated).toLocaleString()}</Td>
                      <Td>
                        <Badge
                          colorScheme={
                            fund.allocated / fund.budget > 0.9 ? 'red' :
                            fund.allocated / fund.budget > 0.7 ? 'yellow' :
                            'green'
                          }
                        >
                          {fund.allocated / fund.budget > 0.9 ? 'Critical' :
                           fund.allocated / fund.budget > 0.7 ? 'Warning' :
                           'Healthy'}
                        </Badge>
                      </Td>
                      <Td>
                        <Menu>
                          <MenuButton
                            as={Button}
                            variant="ghost"
                            size="sm"
                            rightIcon={<FiMoreVertical />}
                          >
                            Actions
                          </MenuButton>
                          <MenuList>
                            <MenuItem icon={<FiBarChart2 />}>View Details</MenuItem>
                            <MenuItem icon={<FiDownload />}>Export Report</MenuItem>
                          </MenuList>
                        </Menu>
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

export default FundingManagement; 