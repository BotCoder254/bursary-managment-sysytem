import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useUserProfile } from '../../contexts/UserProfileContext';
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
} from '@chakra-ui/react';
import { Link } from 'react-router-dom';
import {
  FiAward,
  FiFileText,
  FiUser,
  FiDollarSign,
  FiTrendingUp,
  FiSearch,
} from 'react-icons/fi';
import ProfileCompletionTracker from '../shared/ProfileCompletionTracker';
import ProfileAnalytics from '../shared/ProfileAnalytics';

const Dashboard = () => {
  const { currentUser } = useAuth();
  const { profile } = useUserProfile();
  const [loading, setLoading] = useState(true);

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  useEffect(() => {
    if (profile) {
      setLoading(false);
    }
  }, [profile]);

  const QuickActionCard = ({ title, description, icon, to, buttonText }) => (
    <Card bg={bgColor} borderColor={borderColor}>
      <CardBody>
        <VStack align="stretch" spacing={4}>
          <HStack>
            <Icon as={icon} boxSize={6} color="blue.500" />
            <Heading size="md">{title}</Heading>
          </HStack>
          <Text color="gray.600">{description}</Text>
          <Button
            as={Link}
            to={to}
            colorScheme="blue"
            rightIcon={<Icon as={icon} />}
          >
            {buttonText}
          </Button>
        </VStack>
      </CardBody>
    </Card>
  );

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        <Box>
          <Heading size="lg" mb={2}>Welcome, {profile?.personal?.fullName || currentUser.email}</Heading>
          <Text color="gray.600">Manage your bursary applications and track your progress</Text>
        </Box>

        {/* Profile Completion Section */}
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <ProfileCompletionTracker />
          </CardBody>
        </Card>

        {/* Quick Actions */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
          <QuickActionCard
            title="Find Bursaries"
            description="Discover and apply for available bursaries"
            icon={FiSearch}
            to="/discover"
            buttonText="Browse Bursaries"
          />
          <QuickActionCard
            title="My Applications"
            description="Track your submitted applications"
            icon={FiFileText}
            to="/applications"
            buttonText="View Applications"
          />
          <QuickActionCard
            title="Complete Profile"
            description="Update your profile to improve chances"
            icon={FiUser}
            to="/profile"
            buttonText="Update Profile"
          />
        </SimpleGrid>

        {/* Analytics Overview */}
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <ProfileAnalytics />
          </CardBody>
        </Card>
      </VStack>
    </Container>
  );
};

export default Dashboard; 