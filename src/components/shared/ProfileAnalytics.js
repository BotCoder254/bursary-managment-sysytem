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
  SimpleGrid,
  Progress,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  StatArrow,
  Icon,
  CircularProgress,
  CircularProgressLabel,
  useColorModeValue,
} from '@chakra-ui/react';
import {
  FiUser,
  FiBook,
  FiDollarSign,
  FiFile,
  FiTrendingUp,
  FiCheckCircle,
  FiAlertCircle,
} from 'react-icons/fi';

const ProfileAnalytics = () => {
  const { profile } = useUserProfile();
  const [analytics, setAnalytics] = useState({
    completionRate: 0,
    documentScore: 0,
    academicScore: 0,
    financialScore: 0,
    overallStrength: 0,
  });

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  useEffect(() => {
    if (profile) {
      calculateAnalytics();
    }
  }, [profile]);

  const calculateAnalytics = () => {
    // Check if profile exists and initialize if needed
    if (!profile) return;

    const safeProfile = {
      personal: profile.personal || {},
      academic: profile.academic || {},
      financial: profile.financial || {},
      documents: profile.documents || {},
    };

    // Calculate completion rate
    const completionRate = calculateCompletionRate(safeProfile);
    
    // Calculate document score
    const documentScore = calculateDocumentScore(safeProfile);
    
    // Calculate academic score
    const academicScore = calculateAcademicScore(safeProfile);
    
    // Calculate financial score
    const financialScore = calculateFinancialScore(safeProfile);
    
    // Calculate overall strength
    const overallStrength = (completionRate + documentScore + academicScore + financialScore) / 4;

    setAnalytics({
      completionRate,
      documentScore,
      academicScore,
      financialScore,
      overallStrength,
    });
  };

  const calculateCompletionRate = (safeProfile) => {
    let completed = 0;
    let total = 0;

    Object.keys(safeProfile).forEach(section => {
      if (safeProfile[section]) {
        Object.values(safeProfile[section]).forEach(value => {
          total++;
          if (value) completed++;
        });
      }
    });

    return total === 0 ? 0 : (completed / total) * 100;
  };

  const calculateDocumentScore = (safeProfile) => {
    if (!safeProfile.documents) return 0;
    
    const requiredDocs = Object.keys(safeProfile.documents).length;
    if (requiredDocs === 0) return 0;
    
    const uploadedDocs = Object.values(safeProfile.documents).filter(Boolean).length;
    return (uploadedDocs / requiredDocs) * 100;
  };

  const calculateAcademicScore = (safeProfile) => {
    if (!safeProfile.academic) return 0;
    let score = 0;
    
    // GPA score (60%)
    if (safeProfile.academic.gpa) {
      score += (parseFloat(safeProfile.academic.gpa) / 4) * 60;
    }
    
    // Achievements score (20%)
    if (safeProfile.academic.achievements) {
      score += 20;
    }
    
    // Course completion score (20%)
    if (safeProfile.academic.yearOfStudy) {
      score += 20;
    }
    
    return score;
  };

  const calculateFinancialScore = (safeProfile) => {
    if (!safeProfile.financial) return 0;
    let score = 0;
    
    // Income documentation (40%)
    if (safeProfile.financial.householdIncome) {
      score += 40;
    }
    
    // Financial need statement (30%)
    if (safeProfile.financial.financialNeed) {
      score += 30;
    }
    
    // Additional documentation (30%)
    if (safeProfile.documents?.proofOfIncome) {
      score += 30;
    }
    
    return score;
  };

  return (
    <VStack spacing={6} w="100%">
      {/* Overall Profile Strength */}
      <Card bg={bgColor} borderColor={borderColor} w="100%">
        <CardBody>
          <VStack spacing={4}>
            <Heading size="md">Profile Strength</Heading>
            <HStack spacing={8} align="center" justify="center">
              <CircularProgress
                value={analytics.overallStrength}
                size="120px"
                thickness="8px"
                color={analytics.overallStrength >= 70 ? "green.400" : "orange.400"}
              >
                <CircularProgressLabel>
                  {Math.round(analytics.overallStrength)}%
                </CircularProgressLabel>
              </CircularProgress>
              <Box>
                <Text color="gray.600">
                  Your profile is {analytics.overallStrength >= 70 ? 'strong' : 'needs improvement'}
                </Text>
                <Text fontSize="sm" color="gray.500">
                  {analytics.overallStrength >= 70 
                    ? 'Great job! Your profile is well-completed.'
                    : 'Complete missing sections to improve your profile strength.'}
                </Text>
              </Box>
            </HStack>
          </VStack>
        </CardBody>
      </Card>

      {/* Detailed Metrics */}
      <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6} w="100%">
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <Stat>
              <StatLabel>Profile Completion</StatLabel>
              <StatNumber>{Math.round(analytics.completionRate)}%</StatNumber>
              <StatHelpText>
                <StatArrow type={analytics.completionRate >= 80 ? 'increase' : 'decrease'} />
                {analytics.completionRate >= 80 ? 'Well completed' : 'Needs attention'}
              </StatHelpText>
              <Progress
                value={analytics.completionRate}
                size="sm"
                colorScheme={analytics.completionRate >= 80 ? 'green' : 'orange'}
                mt={2}
              />
            </Stat>
          </CardBody>
        </Card>

        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <Stat>
              <StatLabel>Document Verification</StatLabel>
              <StatNumber>{Math.round(analytics.documentScore)}%</StatNumber>
              <StatHelpText>
                <Icon as={analytics.documentScore === 100 ? FiCheckCircle : FiAlertCircle} 
                      color={analytics.documentScore === 100 ? 'green.500' : 'orange.500'} 
                      mr={2} />
                {analytics.documentScore === 100 ? 'All documents uploaded' : 'Missing documents'}
              </StatHelpText>
              <Progress
                value={analytics.documentScore}
                size="sm"
                colorScheme={analytics.documentScore === 100 ? 'green' : 'orange'}
                mt={2}
              />
            </Stat>
          </CardBody>
        </Card>

        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <Stat>
              <StatLabel>Academic Score</StatLabel>
              <StatNumber>{Math.round(analytics.academicScore)}%</StatNumber>
              <StatHelpText>
                <StatArrow type={analytics.academicScore >= 70 ? 'increase' : 'decrease'} />
                {analytics.academicScore >= 70 ? 'Strong academic profile' : 'Room for improvement'}
              </StatHelpText>
              <Progress
                value={analytics.academicScore}
                size="sm"
                colorScheme={analytics.academicScore >= 70 ? 'green' : 'orange'}
                mt={2}
              />
            </Stat>
          </CardBody>
        </Card>

        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <Stat>
              <StatLabel>Financial Documentation</StatLabel>
              <StatNumber>{Math.round(analytics.financialScore)}%</StatNumber>
              <StatHelpText>
                <Icon as={analytics.financialScore >= 80 ? FiCheckCircle : FiAlertCircle} 
                      color={analytics.financialScore >= 80 ? 'green.500' : 'orange.500'} 
                      mr={2} />
                {analytics.financialScore >= 80 ? 'Well documented' : 'Needs more documentation'}
              </StatHelpText>
              <Progress
                value={analytics.financialScore}
                size="sm"
                colorScheme={analytics.financialScore >= 80 ? 'green' : 'orange'}
                mt={2}
              />
            </Stat>
          </CardBody>
        </Card>
      </SimpleGrid>
    </VStack>
  );
};

export default ProfileAnalytics; 