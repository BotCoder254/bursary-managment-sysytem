import { useState, useEffect } from 'react';
import { useUserProfile } from '../../contexts/UserProfileContext';
import {
  Container,
  VStack,
  HStack,
  Heading,
  Text,
  Card,
  CardBody,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  useColorModeValue,
  Avatar,
  Box,
  Icon,
  SimpleGrid,
  Progress,
  Button,
} from '@chakra-ui/react';
import {
  FiUser,
  FiBook,
  FiDollarSign,
  FiFile,
  FiPieChart,
  FiAward,
  FiEdit2,
} from 'react-icons/fi';

// Import shared components
import KenyanDocumentUpload from './KenyanDocumentUpload';
import KenyanAcademicHistory from './KenyanAcademicHistory';
import KenyanFinancialAssessment from './KenyanFinancialAssessment';
import ProfileCompletionTracker from './ProfileCompletionTracker';
import ProfileAnalytics from './ProfileAnalytics';

const Profile = () => {
  const { profile, updateProfile } = useUserProfile();
  const [activeTab, setActiveTab] = useState(0);

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  const sections = [
    {
      name: 'Overview',
      icon: FiUser,
      component: <ProfileAnalytics />,
    },
    {
      name: 'Academic History',
      icon: FiBook,
      component: <KenyanAcademicHistory />,
    },
    {
      name: 'Financial Assessment',
      icon: FiDollarSign,
      component: <KenyanFinancialAssessment />,
    },
    {
      name: 'Documents',
      icon: FiFile,
      component: <KenyanDocumentUpload />,
    },
    {
      name: 'Progress',
      icon: FiPieChart,
      component: <ProfileCompletionTracker />,
    },
  ];

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        {/* Profile Header */}
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <HStack spacing={8}>
              <Avatar
                size="xl"
                name={profile?.personal?.fullName}
                src={profile?.personal?.photoURL}
              />
              <VStack align="start" spacing={2}>
                <Heading size="lg">{profile?.personal?.fullName}</Heading>
                <Text color="gray.600">{profile?.academic?.institution}</Text>
                <Text color="gray.600">{profile?.academic?.course}</Text>
                <HStack spacing={4}>
                  <Button
                    leftIcon={<FiEdit2 />}
                    size="sm"
                    colorScheme="blue"
                    variant="outline"
                    onClick={() => setActiveTab(1)}
                  >
                    Edit Profile
                  </Button>
                  <Button
                    leftIcon={<FiAward />}
                    size="sm"
                    colorScheme="green"
                    variant="outline"
                    as="a"
                    href="/applications"
                  >
                    View Applications
                  </Button>
                </HStack>
              </VStack>
            </HStack>
          </CardBody>
        </Card>

        {/* Profile Completion Summary */}
        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <VStack align="start" spacing={2}>
                <Text fontWeight="medium">Profile Completion</Text>
                <Progress
                  value={75}
                  size="sm"
                  width="100%"
                  colorScheme="blue"
                  hasStripe
                />
                <Text fontSize="sm" color="gray.600">75% Complete</Text>
              </VStack>
            </CardBody>
          </Card>

          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <VStack align="start" spacing={2}>
                <Text fontWeight="medium">Document Verification</Text>
                <Progress
                  value={60}
                  size="sm"
                  width="100%"
                  colorScheme="green"
                  hasStripe
                />
                <Text fontSize="sm" color="gray.600">3/5 Documents Verified</Text>
              </VStack>
            </CardBody>
          </Card>

          <Card bg={bgColor} borderColor={borderColor}>
            <CardBody>
              <VStack align="start" spacing={2}>
                <Text fontWeight="medium">Application Status</Text>
                <Progress
                  value={40}
                  size="sm"
                  width="100%"
                  colorScheme="orange"
                  hasStripe
                />
                <Text fontSize="sm" color="gray.600">2 Active Applications</Text>
              </VStack>
            </CardBody>
          </Card>
        </SimpleGrid>

        {/* Main Content */}
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <Tabs
              index={activeTab}
              onChange={setActiveTab}
              variant="enclosed"
              colorScheme="blue"
            >
              <TabList>
                {sections.map((section, index) => (
                  <Tab key={index}>
                    <Icon as={section.icon} mr={2} />
                    {section.name}
                  </Tab>
                ))}
              </TabList>

              <TabPanels>
                {sections.map((section, index) => (
                  <TabPanel key={index}>
                    {section.component}
                  </TabPanel>
                ))}
              </TabPanels>
            </Tabs>
          </CardBody>
        </Card>
      </VStack>
    </Container>
  );
};

export default Profile; 