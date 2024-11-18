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
  FormControl,
  FormLabel,
  Input,
  Select,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Button,
  SimpleGrid,
  Divider,
  useToast,
  useColorModeValue,
  Textarea,
  List,
  ListItem,
  ListIcon,
  IconButton,
  Badge,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
} from '@chakra-ui/react';
import {
  FiBook,
  FiAward,
  FiPlus,
  FiTrash2,
  FiCheck,
  FiInfo,
} from 'react-icons/fi';

const KenyanAcademicHistory = () => {
  const { profile, updateProfile } = useUserProfile();
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const [academicData, setAcademicData] = useState({
    secondary: {
      school: '',
      yearCompleted: '',
      kcseGrade: '',
      kcsePoints: '',
      subjects: [],
    },
    highSchool: {
      kcpeSchool: '',
      kcpeYear: '',
      kcpeMarks: '',
    },
    tertiary: {
      institution: '',
      course: '',
      level: '',
      yearOfStudy: '',
      expectedGraduation: '',
      currentGPA: '',
    },
    achievements: [],
    certifications: [],
    extraCurricular: [],
  });

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  useEffect(() => {
    if (profile?.academic) {
      setAcademicData(profile.academic);
    }
  }, [profile]);

  const handleChange = (section, field, value) => {
    setAcademicData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleArrayAdd = (field, value) => {
    if (!value.trim()) return;
    setAcademicData(prev => ({
      ...prev,
      [field]: [...prev[field], value]
    }));
  };

  const handleArrayRemove = (field, index) => {
    setAcademicData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await updateProfile({
        ...profile,
        academic: academicData,
      });

      toast({
        title: 'Academic information updated',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Error updating academic information',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
    setLoading(false);
  };

  return (
    <VStack spacing={6} w="100%">
      <Alert status="info" borderRadius="md">
        <AlertIcon />
        <Box>
          <AlertTitle>Academic History Guidelines</AlertTitle>
          <AlertDescription>
            <Text mb={2}>Please provide accurate academic information:</Text>
            <List spacing={1}>
              <ListItem>
                <ListIcon as={FiInfo} />
                Include all educational qualifications
              </ListItem>
              <ListItem>
                <ListIcon as={FiInfo} />
                List achievements and certifications
              </ListItem>
              <ListItem>
                <ListIcon as={FiInfo} />
                Provide supporting documents where required
              </ListItem>
            </List>
          </AlertDescription>
        </Box>
      </Alert>

      {/* Secondary Education */}
      <Card bg={bgColor} borderColor={borderColor} w="100%">
        <CardBody>
          <VStack align="stretch" spacing={6}>
            <Heading size="md">Secondary Education (KCSE)</Heading>
            
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
              <FormControl isRequired>
                <FormLabel>School Name</FormLabel>
                <Input
                  value={academicData.secondary.school}
                  onChange={(e) => handleChange('secondary', 'school', e.target.value)}
                  placeholder="Enter your secondary school name"
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Year Completed</FormLabel>
                <Input
                  type="number"
                  value={academicData.secondary.yearCompleted}
                  onChange={(e) => handleChange('secondary', 'yearCompleted', e.target.value)}
                  placeholder="Year of completion"
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>KCSE Grade</FormLabel>
                <Select
                  value={academicData.secondary.kcseGrade}
                  onChange={(e) => handleChange('secondary', 'kcseGrade', e.target.value)}
                >
                  <option value="">Select grade</option>
                  <option value="A">A</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B">B</option>
                  <option value="B-">B-</option>
                  <option value="C+">C+</option>
                  <option value="C">C</option>
                  <option value="C-">C-</option>
                  <option value="D+">D+</option>
                  <option value="D">D</option>
                  <option value="D-">D-</option>
                  <option value="E">E</option>
                </Select>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>KCSE Points</FormLabel>
                <NumberInput
                  value={academicData.secondary.kcsePoints}
                  onChange={(value) => handleChange('secondary', 'kcsePoints', value)}
                  min={0}
                  max={84}
                >
                  <NumberInputField />
                  <NumberInputStepper>
                    <NumberIncrementStepper />
                    <NumberDecrementStepper />
                  </NumberInputStepper>
                </NumberInput>
              </FormControl>
            </SimpleGrid>
          </VStack>
        </CardBody>
      </Card>

      {/* Primary Education */}
      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <VStack align="stretch" spacing={6}>
            <Heading size="md">Primary Education (KCPE)</Heading>
            
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
              <FormControl isRequired>
                <FormLabel>School Name</FormLabel>
                <Input
                  value={academicData.highSchool.kcpeSchool}
                  onChange={(e) => handleChange('highSchool', 'kcpeSchool', e.target.value)}
                  placeholder="Enter your primary school name"
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Year Completed</FormLabel>
                <Input
                  type="number"
                  value={academicData.highSchool.kcpeYear}
                  onChange={(e) => handleChange('highSchool', 'kcpeYear', e.target.value)}
                  placeholder="Year of completion"
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>KCPE Marks</FormLabel>
                <NumberInput
                  value={academicData.highSchool.kcpeMarks}
                  onChange={(value) => handleChange('highSchool', 'kcpeMarks', value)}
                  min={0}
                  max={500}
                >
                  <NumberInputField />
                  <NumberInputStepper>
                    <NumberIncrementStepper />
                    <NumberDecrementStepper />
                  </NumberInputStepper>
                </NumberInput>
              </FormControl>
            </SimpleGrid>
          </VStack>
        </CardBody>
      </Card>

      {/* Tertiary Education */}
      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <VStack align="stretch" spacing={6}>
            <Heading size="md">Current Education</Heading>
            
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
              <FormControl isRequired>
                <FormLabel>Institution</FormLabel>
                <Input
                  value={academicData.tertiary.institution}
                  onChange={(e) => handleChange('tertiary', 'institution', e.target.value)}
                  placeholder="Enter your current institution"
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Course</FormLabel>
                <Input
                  value={academicData.tertiary.course}
                  onChange={(e) => handleChange('tertiary', 'course', e.target.value)}
                  placeholder="Enter your course name"
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Level</FormLabel>
                <Select
                  value={academicData.tertiary.level}
                  onChange={(e) => handleChange('tertiary', 'level', e.target.value)}
                >
                  <option value="">Select level</option>
                  <option value="certificate">Certificate</option>
                  <option value="diploma">Diploma</option>
                  <option value="degree">Degree</option>
                  <option value="masters">Masters</option>
                  <option value="phd">PhD</option>
                </Select>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Year of Study</FormLabel>
                <Select
                  value={academicData.tertiary.yearOfStudy}
                  onChange={(e) => handleChange('tertiary', 'yearOfStudy', e.target.value)}
                >
                  <option value="">Select year</option>
                  <option value="1">First Year</option>
                  <option value="2">Second Year</option>
                  <option value="3">Third Year</option>
                  <option value="4">Fourth Year</option>
                  <option value="5">Fifth Year</option>
                  <option value="6">Sixth Year</option>
                </Select>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Expected Graduation</FormLabel>
                <Input
                  type="date"
                  value={academicData.tertiary.expectedGraduation}
                  onChange={(e) => handleChange('tertiary', 'expectedGraduation', e.target.value)}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Current GPA/Grade</FormLabel>
                <NumberInput
                  value={academicData.tertiary.currentGPA}
                  onChange={(value) => handleChange('tertiary', 'currentGPA', value)}
                  min={0}
                  max={4}
                  step={0.01}
                >
                  <NumberInputField />
                  <NumberInputStepper>
                    <NumberIncrementStepper />
                    <NumberDecrementStepper />
                  </NumberInputStepper>
                </NumberInput>
              </FormControl>
            </SimpleGrid>
          </VStack>
        </CardBody>
      </Card>

      {/* Achievements and Certifications */}
      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <VStack align="stretch" spacing={6}>
            <Heading size="md">Achievements and Certifications</Heading>

            {/* Achievements */}
            <Box>
              <FormControl>
                <FormLabel>Academic Achievements</FormLabel>
                <HStack>
                  <Input
                    placeholder="Enter achievement"
                    id="achievement-input"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleArrayAdd('achievements', e.target.value);
                        e.target.value = '';
                      }
                    }}
                  />
                  <IconButton
                    icon={<FiPlus />}
                    onClick={() => {
                      const input = document.getElementById('achievement-input');
                      handleArrayAdd('achievements', input.value);
                      input.value = '';
                    }}
                  />
                </HStack>
              </FormControl>
              <List spacing={2} mt={2}>
                {academicData.achievements.map((achievement, index) => (
                  <ListItem key={index}>
                    <HStack justify="space-between">
                      <HStack>
                        <ListIcon as={FiAward} color="green.500" />
                        <Text>{achievement}</Text>
                      </HStack>
                      <IconButton
                        size="sm"
                        icon={<FiTrash2 />}
                        onClick={() => handleArrayRemove('achievements', index)}
                        colorScheme="red"
                        variant="ghost"
                      />
                    </HStack>
                  </ListItem>
                ))}
              </List>
            </Box>

            {/* Certifications */}
            <Box>
              <FormControl>
                <FormLabel>Certifications</FormLabel>
                <HStack>
                  <Input
                    placeholder="Enter certification"
                    id="certification-input"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleArrayAdd('certifications', e.target.value);
                        e.target.value = '';
                      }
                    }}
                  />
                  <IconButton
                    icon={<FiPlus />}
                    onClick={() => {
                      const input = document.getElementById('certification-input');
                      handleArrayAdd('certifications', input.value);
                      input.value = '';
                    }}
                  />
                </HStack>
              </FormControl>
              <List spacing={2} mt={2}>
                {academicData.certifications.map((cert, index) => (
                  <ListItem key={index}>
                    <HStack justify="space-between">
                      <HStack>
                        <ListIcon as={FiCheck} color="blue.500" />
                        <Text>{cert}</Text>
                      </HStack>
                      <IconButton
                        size="sm"
                        icon={<FiTrash2 />}
                        onClick={() => handleArrayRemove('certifications', index)}
                        colorScheme="red"
                        variant="ghost"
                      />
                    </HStack>
                  </ListItem>
                ))}
              </List>
            </Box>
          </VStack>
        </CardBody>
      </Card>

      <Button
        colorScheme="blue"
        size="lg"
        width="full"
        onClick={handleSubmit}
        isLoading={loading}
        leftIcon={<FiCheck />}
      >
        Save Academic Information
      </Button>
    </VStack>
  );
};

export default KenyanAcademicHistory; 