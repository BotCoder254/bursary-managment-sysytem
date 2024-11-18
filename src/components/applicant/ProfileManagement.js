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
  Grid,
  GridItem,
  FormControl,
  FormLabel,
  Input,
  Select,
  Button,
  useToast,
  Progress,
  Box,
  useSteps,
  useColorModeValue,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Textarea,
  Step,
  StepDescription,
  StepIcon,
  StepIndicator,
  StepNumber,
  StepSeparator,
  StepStatus,
  StepTitle,
  Stepper,
} from '@chakra-ui/react';

const steps = [
  { title: 'Personal Details', description: 'Basic Information' },
  { title: 'Academic Background', description: 'Education Details' },
  { title: 'Financial Information', description: 'Income & Support' },
  { title: 'Documents', description: 'Upload Required Files' },
];

const ProfileManagement = () => {
  const { profile, updateProfile } = useUserProfile();
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const toast = useToast();

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  const [formData, setFormData] = useState({
    personal: {
      fullName: '',
      email: '',
      phone: '',
      address: '',
      dateOfBirth: '',
      nationality: '',
      idNumber: '',
    },
    academic: {
      institution: '',
      course: '',
      yearOfStudy: '',
      studentId: '',
      gpa: '',
    },
    financial: {
      householdIncome: '',
      dependents: '',
      primaryProvider: '',
      livingArrangement: '',
    },
    documents: {},
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        personal: {
          fullName: profile.personal?.fullName || '',
          email: profile.personal?.email || '',
          phone: profile.personal?.phone || '',
          address: profile.personal?.address || '',
          dateOfBirth: profile.personal?.dateOfBirth || '',
          nationality: profile.personal?.nationality || '',
          idNumber: profile.personal?.idNumber || '',
        },
        academic: {
          institution: profile.academic?.institution || '',
          course: profile.academic?.course || '',
          yearOfStudy: profile.academic?.yearOfStudy || '',
          studentId: profile.academic?.studentId || '',
          gpa: profile.academic?.gpa || '',
        },
        financial: {
          householdIncome: profile.financial?.householdIncome || '',
          dependents: profile.financial?.dependents || '',
          primaryProvider: profile.financial?.primaryProvider || '',
          livingArrangement: profile.financial?.livingArrangement || '',
        },
        documents: profile.documents || {},
      });
    }
  }, [profile]);

  const handleChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleNext = () => {
    setActiveStep((prevStep) => Math.min(prevStep + 1, steps.length - 1));
  };

  const handlePrevious = () => {
    setActiveStep((prevStep) => Math.max(prevStep - 1, 0));
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      await updateProfile(formData);
      toast({
        title: 'Profile updated successfully',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Error updating profile',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid templateColumns="repeat(2, 1fr)" gap={6}>
            <GridItem colSpan={2}>
              <FormControl isRequired>
                <FormLabel>Full Name</FormLabel>
                <Input
                  value={formData.personal.fullName}
                  onChange={(e) => handleChange('personal', 'fullName', e.target.value)}
                />
              </FormControl>
            </GridItem>
            {/* Add other personal fields */}
          </Grid>
        );
      case 1:
        return (
          <Grid templateColumns="repeat(2, 1fr)" gap={6}>
            <GridItem colSpan={2}>
              <FormControl isRequired>
                <FormLabel>Institution</FormLabel>
                <Input
                  value={formData.academic.institution}
                  onChange={(e) => handleChange('academic', 'institution', e.target.value)}
                />
              </FormControl>
            </GridItem>
            {/* Add other academic fields */}
          </Grid>
        );
      case 2:
        return (
          <Grid templateColumns="repeat(2, 1fr)" gap={6}>
            <GridItem colSpan={2}>
              <FormControl isRequired>
                <FormLabel>Household Income</FormLabel>
                <Input
                  value={formData.financial.householdIncome}
                  onChange={(e) => handleChange('financial', 'householdIncome', e.target.value)}
                />
              </FormControl>
            </GridItem>
            {/* Add other financial fields */}
          </Grid>
        );
      case 3:
        return (
          <Grid templateColumns="repeat(2, 1fr)" gap={6}>
            {/* Add document upload fields */}
          </Grid>
        );
      default:
        return null;
    }
  };

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <VStack spacing={8}>
              <Stepper index={activeStep} size="lg" colorScheme="blue">
                {steps.map((step, index) => (
                  <Step key={index}>
                    <StepIndicator>
                      <StepStatus
                        complete={<StepIcon />}
                        incomplete={<StepNumber />}
                        active={<StepNumber />}
                      />
                    </StepIndicator>
                    <Box flexShrink="0">
                      <StepTitle>{step.title}</StepTitle>
                      <StepDescription>{step.description}</StepDescription>
                    </Box>
                    <StepSeparator />
                  </Step>
                ))}
              </Stepper>

              {renderStepContent(activeStep)}

              <HStack justify="space-between" w="100%">
                <Button
                  onClick={handlePrevious}
                  isDisabled={activeStep === 0}
                >
                  Previous
                </Button>
                {activeStep === steps.length - 1 ? (
                  <Button
                    colorScheme="blue"
                    onClick={handleSubmit}
                    isLoading={loading}
                  >
                    Submit
                  </Button>
                ) : (
                  <Button
                    onClick={handleNext}
                    colorScheme="blue"
                  >
                    Next
                  </Button>
                )}
              </HStack>
            </VStack>
          </CardBody>
        </Card>
      </VStack>
    </Container>
  );
};

export default ProfileManagement; 