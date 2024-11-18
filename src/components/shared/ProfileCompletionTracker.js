import { useState, useEffect } from 'react';
import { useUserProfile } from '../../contexts/UserProfileContext';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Card,
  CardBody,
  Progress,
  SimpleGrid,
  Icon,
  Button,
  List,
  ListItem,
  ListIcon,
  CircularProgress,
  CircularProgressLabel,
  Badge,
  Tooltip,
  Collapse,
  useDisclosure,
  useColorModeValue,
} from '@chakra-ui/react';
import {
  FiCheckCircle,
  FiXCircle,
  FiAlertTriangle,
  FiChevronDown,
  FiChevronUp,
  FiUser,
  FiBook,
  FiDollarSign,
  FiFile,
  FiAward,
  FiTrendingUp,
} from 'react-icons/fi';

const ProfileCompletionTracker = () => {
  const { profile } = useUserProfile();
  const [completionStats, setCompletionStats] = useState({
    overall: 0,
    sections: {},
    recommendations: [],
  });
  const { isOpen, onToggle } = useDisclosure();

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const highlightColor = useColorModeValue('blue.50', 'blue.900');

  const sections = {
    personal: {
      title: 'Personal Information',
      icon: FiUser,
      fields: ['fullName', 'email', 'phone', 'address', 'dateOfBirth'],
      weight: 25,
    },
    academic: {
      title: 'Academic Details',
      icon: FiBook,
      fields: ['institution', 'course', 'gpa', 'yearOfStudy', 'achievements'],
      weight: 30,
    },
    financial: {
      title: 'Financial Information',
      icon: FiDollarSign,
      fields: ['householdIncome', 'dependents', 'financialNeed'],
      weight: 25,
    },
    documents: {
      title: 'Required Documents',
      icon: FiFile,
      fields: ['transcript', 'idDocument', 'proofOfIncome'],
      weight: 20,
    },
  };

  useEffect(() => {
    if (profile) {
      calculateCompletionStats();
    }
  }, [profile]);

  const calculateCompletionStats = () => {
    const sectionStats = {};
    let overallCompletion = 0;
    const recommendations = [];

    // Calculate completion for each section
    Object.entries(sections).forEach(([sectionKey, section]) => {
      let completedFields = 0;
      const totalFields = section.fields.length;

      section.fields.forEach(field => {
        if (profile[sectionKey]?.[field]) {
          completedFields++;
        } else {
          recommendations.push({
            section: section.title,
            field: field.replace(/([A-Z])/g, ' $1').trim(),
            priority: getPriority(sectionKey, field),
          });
        }
      });

      const sectionCompletion = (completedFields / totalFields) * 100;
      sectionStats[sectionKey] = {
        completion: sectionCompletion,
        weight: section.weight,
        completedFields,
        totalFields,
      };

      overallCompletion += (sectionCompletion * section.weight) / 100;
    });

    setCompletionStats({
      overall: Math.round(overallCompletion),
      sections: sectionStats,
      recommendations: recommendations.sort((a, b) => b.priority - a.priority),
    });
  };

  const getPriority = (section, field) => {
    const priorities = {
      personal: { fullName: 5, email: 5 },
      academic: { gpa: 5, course: 4 },
      financial: { householdIncome: 5 },
      documents: { transcript: 5, idDocument: 5 },
    };
    return priorities[section]?.[field] || 3;
  };

  const getCompletionColor = (percentage) => {
    if (percentage >= 80) return 'green';
    if (percentage >= 50) return 'orange';
    return 'red';
  };

  return (
    <VStack spacing={6} w="100%">
      {/* Overall Progress */}
      <Card bg={bgColor} borderColor={borderColor} w="100%">
        <CardBody>
          <VStack spacing={6}>
            <HStack spacing={8} align="center" justify="center">
              <CircularProgress
                value={completionStats.overall}
                size="120px"
                thickness="8px"
                color={`${getCompletionColor(completionStats.overall)}.400`}
              >
                <CircularProgressLabel>
                  {completionStats.overall}%
                </CircularProgressLabel>
              </CircularProgress>
              <Box>
                <Heading size="md">Profile Completion</Heading>
                <Text color="gray.600" mt={2}>
                  {completionStats.overall >= 80
                    ? 'Your profile is well-completed!'
                    : 'Keep going! Complete your profile to increase your chances.'}
                </Text>
              </Box>
            </HStack>

            <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={4} w="100%">
              {Object.entries(sections).map(([key, section]) => (
                <Box key={key}>
                  <HStack mb={2}>
                    <Icon as={section.icon} color="gray.500" />
                    <Text fontWeight="medium">{section.title}</Text>
                  </HStack>
                  <Progress
                    value={completionStats.sections[key]?.completion || 0}
                    size="sm"
                    colorScheme={getCompletionColor(completionStats.sections[key]?.completion || 0)}
                    hasStripe
                  />
                  <Text fontSize="sm" color="gray.600" mt={1}>
                    {completionStats.sections[key]?.completedFields || 0}/
                    {completionStats.sections[key]?.totalFields || 0} completed
                  </Text>
                </Box>
              ))}
            </SimpleGrid>
          </VStack>
        </CardBody>
      </Card>

      {/* Recommendations */}
      <Card bg={bgColor} borderColor={borderColor} w="100%">
        <CardBody>
          <VStack align="stretch" spacing={4}>
            <HStack justify="space-between">
              <Heading size="md">
                <Icon as={FiTrendingUp} mr={2} />
                Improvement Recommendations
              </Heading>
              <Button
                rightIcon={isOpen ? <FiChevronUp /> : <FiChevronDown />}
                variant="ghost"
                onClick={onToggle}
              >
                {isOpen ? 'Show Less' : 'Show More'}
              </Button>
            </HStack>

            <Collapse in={isOpen}>
              <List spacing={3}>
                {completionStats.recommendations.map((rec, index) => (
                  <ListItem
                    key={index}
                    p={3}
                    bg={highlightColor}
                    borderRadius="md"
                  >
                    <HStack justify="space-between">
                      <HStack>
                        <ListIcon
                          as={FiAlertTriangle}
                          color={`${getCompletionColor(50)}.500`}
                        />
                        <VStack align="start" spacing={0}>
                          <Text fontWeight="medium">
                            Complete your {rec.field}
                          </Text>
                          <Text fontSize="sm" color="gray.600">
                            Section: {rec.section}
                          </Text>
                        </VStack>
                      </HStack>
                      <Badge
                        colorScheme={rec.priority >= 5 ? 'red' : 'orange'}
                        variant="subtle"
                      >
                        {rec.priority >= 5 ? 'High Priority' : 'Medium Priority'}
                      </Badge>
                    </HStack>
                  </ListItem>
                ))}
              </List>
            </Collapse>

            {completionStats.recommendations.length === 0 && (
              <HStack
                p={4}
                bg="green.50"
                borderRadius="md"
                color="green.700"
              >
                <Icon as={FiCheckCircle} />
                <Text>Great job! Your profile is complete.</Text>
              </HStack>
            )}
          </VStack>
        </CardBody>
      </Card>
    </VStack>
  );
};

export default ProfileCompletionTracker; 