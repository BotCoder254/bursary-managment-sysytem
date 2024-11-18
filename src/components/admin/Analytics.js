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
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  StatArrow,
  Progress,
  Divider,
  InputGroup,
  Input,
  InputLeftElement,
  Tooltip,
  Flex,
} from '@chakra-ui/react';
import {
  FiBarChart2,
  FiPieChart,
  FiTrendingUp,
  FiDownload,
  FiUsers,
  FiDollarSign,
  FiActivity,
  FiMap,
  FiCalendar,
  FiFilter,
  FiSearch,
  FiMoreVertical,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiFileText,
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
  AreaChart,
  Area,
} from 'recharts';

const Analytics = () => {
  const [analyticsData, setAnalyticsData] = useState({
    totalApplicants: 0,
    totalFunds: 0,
    successRate: 0,
    activeApplications: 0,
  });
  const [auditLogs, setAuditLogs] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState('year');
  const [loading, setLoading] = useState(true);

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  useEffect(() => {
    fetchAnalyticsData();
    fetchAuditLogs();
  }, [selectedPeriod]);

  const fetchAnalyticsData = async () => {
    try {
      // Fetch analytics data from Firestore
      // This would be replaced with actual data fetching logic
      setAnalyticsData({
        totalApplicants: 1250,
        totalFunds: 750000,
        successRate: 68,
        activeApplications: 325,
      });
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      // Fetch audit logs from Firestore
      // This would be replaced with actual data fetching logic
      const logs = [
        {
          id: 1,
          action: 'Application Approved',
          user: 'Admin User',
          timestamp: new Date(),
          details: 'Approved bursary application #12345',
        },
        // Add more logs
      ];
      setAuditLogs(logs);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const demographicData = [
    { name: 'Engineering', value: 35 },
    { name: 'Medicine', value: 25 },
    { name: 'Business', value: 20 },
    { name: 'Science', value: 15 },
    { name: 'Arts', value: 5 },
  ];

  const applicationTrends = [
    { month: 'Jan', applications: 65, approved: 45, rejected: 20 },
    { month: 'Feb', applications: 75, approved: 50, rejected: 25 },
    { month: 'Mar', applications: 85, approved: 60, rejected: 25 },
    { month: 'Apr', applications: 95, approved: 70, rejected: 25 },
    { month: 'May', applications: 105, approved: 80, rejected: 25 },
    { month: 'Jun', applications: 115, approved: 90, rejected: 25 },
  ];

  const regionData = [
    { region: 'North', applicants: 450, funds: 250000 },
    { region: 'South', applicants: 350, funds: 180000 },
    { region: 'East', applicants: 280, funds: 150000 },
    { region: 'West', applicants: 170, funds: 90000 },
  ];

  const generateReport = (type) => {
    // Implementation for report generation
    console.log(`Generating ${type} report`);
  };

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        <HStack justify="space-between">
          <Box>
            <Heading size="lg" mb={2}>Analytics Dashboard</Heading>
            <Text color="gray.600">Comprehensive insights and reporting</Text>
          </Box>
          <Select
            maxW="200px"
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
          >
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
            <option value="all">All Time</option>
          </Select>
        </HStack>

        {/* Key Metrics */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Total Applicants</StatLabel>
                <StatNumber>{analyticsData.totalApplicants}</StatNumber>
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
                <StatLabel>Total Funds Allocated</StatLabel>
                <StatNumber>${analyticsData.totalFunds.toLocaleString()}</StatNumber>
                <StatHelpText>
                  <StatArrow type="increase" />
                  12.5%
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Success Rate</StatLabel>
                <StatNumber>{analyticsData.successRate}%</StatNumber>
                <Progress
                  value={analyticsData.successRate}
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
                <StatLabel>Active Applications</StatLabel>
                <StatNumber>{analyticsData.activeApplications}</StatNumber>
                <StatHelpText>
                  <StatArrow type="decrease" />
                  9.05%
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </SimpleGrid>

        {/* Analytics Tabs */}
        <Tabs>
          <TabList>
            <Tab><Icon as={FiBarChart2} mr={2} /> Application Trends</Tab>
            <Tab><Icon as={FiPieChart} mr={2} /> Demographics</Tab>
            <Tab><Icon as={FiMap} mr={2} /> Regional Analysis</Tab>
            <Tab><Icon as={FiActivity} mr={2} /> Audit Logs</Tab>
          </TabList>

          <TabPanels>
            {/* Application Trends */}
            <TabPanel>
              <Card bg={bgColor} borderColor={borderColor}>
                <CardBody>
                  <VStack spacing={6}>
                    <HStack justify="space-between" w="100%">
                      <Heading size="md">Application Trends</Heading>
                      <Button
                        leftIcon={<FiDownload />}
                        onClick={() => generateReport('trends')}
                        size="sm"
                      >
                        Export Data
                      </Button>
                    </HStack>
                    <Box w="100%" h="400px">
                      <ResponsiveContainer>
                        <AreaChart data={applicationTrends}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis />
                          <RechartTooltip />
                          <Legend />
                          <Area
                            type="monotone"
                            dataKey="applications"
                            stackId="1"
                            stroke="#8884d8"
                            fill="#8884d8"
                          />
                          <Area
                            type="monotone"
                            dataKey="approved"
                            stackId="2"
                            stroke="#82ca9d"
                            fill="#82ca9d"
                          />
                          <Area
                            type="monotone"
                            dataKey="rejected"
                            stackId="3"
                            stroke="#ffc658"
                            fill="#ffc658"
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
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                <Card bg={bgColor} borderColor={borderColor}>
                  <CardBody>
                    <VStack spacing={6}>
                      <Heading size="md">Field of Study Distribution</Heading>
                      <Box w="100%" h="300px">
                        <ResponsiveContainer>
                          <PieChart>
                            <Pie
                              data={demographicData}
                              dataKey="value"
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              outerRadius={100}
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

                <Card bg={bgColor} borderColor={borderColor}>
                  <CardBody>
                    <VStack spacing={6}>
                      <Heading size="md">Demographic Metrics</Heading>
                      <Table variant="simple">
                        <Thead>
                          <Tr>
                            <Th>Category</Th>
                            <Th>Count</Th>
                            <Th>Percentage</Th>
                          </Tr>
                        </Thead>
                        <Tbody>
                          {demographicData.map((item) => (
                            <Tr key={item.name}>
                              <Td>{item.name}</Td>
                              <Td>{item.value}</Td>
                              <Td>{((item.value / demographicData.reduce((acc, curr) => acc + curr.value, 0)) * 100).toFixed(1)}%</Td>
                            </Tr>
                          ))}
                        </Tbody>
                      </Table>
                    </VStack>
                  </CardBody>
                </Card>
              </SimpleGrid>
            </TabPanel>

            {/* Regional Analysis */}
            <TabPanel>
              <Card bg={bgColor} borderColor={borderColor}>
                <CardBody>
                  <VStack spacing={6}>
                    <HStack justify="space-between" w="100%">
                      <Heading size="md">Regional Distribution</Heading>
                      <Button
                        leftIcon={<FiDownload />}
                        onClick={() => generateReport('regional')}
                        size="sm"
                      >
                        Export Report
                      </Button>
                    </HStack>
                    <Box w="100%" h="400px">
                      <ResponsiveContainer>
                        <BarChart data={regionData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="region" />
                          <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                          <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
                          <RechartTooltip />
                          <Legend />
                          <Bar yAxisId="left" dataKey="applicants" fill="#8884d8" name="Applicants" />
                          <Bar yAxisId="right" dataKey="funds" fill="#82ca9d" name="Funds Allocated ($)" />
                        </BarChart>
                      </ResponsiveContainer>
                    </Box>
                  </VStack>
                </CardBody>
              </Card>
            </TabPanel>

            {/* Audit Logs */}
            <TabPanel>
              <Card bg={bgColor} borderColor={borderColor}>
                <CardBody>
                  <VStack spacing={6}>
                    <HStack justify="space-between" w="100%">
                      <Heading size="md">Audit Trail</Heading>
                      <InputGroup maxW="300px">
                        <InputLeftElement children={<FiSearch color="gray.500" />} />
                        <Input placeholder="Search audit logs..." />
                      </InputGroup>
                    </HStack>
                    <Table variant="simple">
                      <Thead>
                        <Tr>
                          <Th>Action</Th>
                          <Th>User</Th>
                          <Th>Timestamp</Th>
                          <Th>Details</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {auditLogs.map((log) => (
                          <Tr key={log.id}>
                            <Td>{log.action}</Td>
                            <Td>{log.user}</Td>
                            <Td>{log.timestamp.toLocaleString()}</Td>
                            <Td>{log.details}</Td>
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
      </VStack>
    </Container>
  );
};

export default Analytics; 