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
  Textarea,
  Button,
  SimpleGrid,
  Divider,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  List,
  ListItem,
  ListIcon,
  useToast,
  useColorModeValue,
  Radio,
  RadioGroup,
  Stack,
  Checkbox,
} from '@chakra-ui/react';
import { FiInfo, FiDollarSign, FiUsers, FiHome, FiCheck } from 'react-icons/fi';

const KenyanFinancialAssessment = () => {
  const { profile, updateProfile } = useUserProfile();
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const [financialData, setFinancialData] = useState({
    householdIncome: {
      primary: {
        source: '',
        amount: '',
        frequency: 'monthly',
      },
      secondary: {
        source: '',
        amount: '',
        frequency: 'monthly',
      },
    },
    household: {
      familySize: '',
      dependents: '',
      primaryProvider: '',
      livingArrangement: '',
      countyOfResidence: '',
    },
    expenses: {
      tuitionFees: '',
      accommodation: '',
      transport: '',
      books: '',
      other: '',
    },
    circumstances: {
      orphanStatus: 'none', // none, single, double
      disabilities: false,
      chronicIllness: false,
      singleParent: false,
      unemployedParents: false,
      details: '',
    },
    funding: {
      otherBursaries: false,
      bursaryDetails: '',
      helb: false,
      helbAmount: '',
      workStudy: false,
    },
  });

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  useEffect(() => {
    if (profile?.financial) {
      setFinancialData(profile.financial);
    }
  }, [profile]);

  const handleChange = (section, field, value) => {
    setFinancialData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleNestedChange = (section, subsection, field, value) => {
    setFinancialData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [subsection]: {
          ...prev[section][subsection],
          [field]: value
        }
      }
    }));
  };

  const calculateTotalExpenses = () => {
    const { tuitionFees, accommodation, transport, books, other } = financialData.expenses;
    return Object.values({ tuitionFees, accommodation, transport, books, other })
      .reduce((sum, value) => sum + (Number(value) || 0), 0);
  };

  const calculateTotalIncome = () => {
    const primary = Number(financialData.householdIncome.primary.amount) || 0;
    const secondary = Number(financialData.householdIncome.secondary.amount) || 0;
    return primary + secondary;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await updateProfile({
        ...profile,
        financial: financialData,
      });

      toast({
        title: 'Financial information updated',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Error updating financial information',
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
          <AlertTitle>Financial Assessment Guidelines</AlertTitle>
          <AlertDescription>
            <Text mb={2}>Please provide accurate financial information to help us assess your needs.</Text>
            <List spacing={1}>
              <ListItem>
                <ListIcon as={FiInfo} />
                All income sources must be documented
              </ListItem>
              <ListItem>
                <ListIcon as={FiInfo} />
                Include all household members' income
              </ListItem>
              <ListItem>
                <ListIcon as={FiInfo} />
                Supporting documents may be required
              </ListItem>
            </List>
          </AlertDescription>
        </Box>
      </Alert>

      {/* Household Income */}
      <Card bg={bgColor} borderColor={borderColor} w="100%">
        <CardBody>
          <VStack align="stretch" spacing={6}>
            <Heading size="md">Household Income</Heading>
            
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
              {/* Primary Income */}
              <Box>
                <Text fontWeight="medium" mb={4}>Primary Income Source</Text>
                <VStack spacing={4}>
                  <FormControl isRequired>
                    <FormLabel>Source</FormLabel>
                    <Select
                      value={financialData.householdIncome.primary.source}
                      onChange={(e) => handleNestedChange('householdIncome', 'primary', 'source', e.target.value)}
                    >
                      <option value="">Select source</option>
                      <option value="salary">Salary/Wages</option>
                      <option value="business">Business Income</option>
                      <option value="farming">Farming</option>
                      <option value="pension">Pension</option>
                      <option value="other">Other</option>
                    </Select>
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>Amount (KES)</FormLabel>
                    <NumberInput
                      value={financialData.householdIncome.primary.amount}
                      onChange={(value) => handleNestedChange('householdIncome', 'primary', 'amount', value)}
                    >
                      <NumberInputField />
                      <NumberInputStepper>
                        <NumberIncrementStepper />
                        <NumberDecrementStepper />
                      </NumberInputStepper>
                    </NumberInput>
                  </FormControl>

                  <FormControl>
                    <FormLabel>Frequency</FormLabel>
                    <Select
                      value={financialData.householdIncome.primary.frequency}
                      onChange={(e) => handleNestedChange('householdIncome', 'primary', 'frequency', e.target.value)}
                    >
                      <option value="monthly">Monthly</option>
                      <option value="annually">Annually</option>
                      <option value="irregular">Irregular</option>
                    </Select>
                  </FormControl>
                </VStack>
              </Box>

              {/* Secondary Income */}
              <Box>
                <Text fontWeight="medium" mb={4}>Secondary Income Source (if any)</Text>
                <VStack spacing={4}>
                  <FormControl>
                    <FormLabel>Source</FormLabel>
                    <Select
                      value={financialData.householdIncome.secondary.source}
                      onChange={(e) => handleNestedChange('householdIncome', 'secondary', 'source', e.target.value)}
                    >
                      <option value="">Select source</option>
                      <option value="salary">Salary/Wages</option>
                      <option value="business">Business Income</option>
                      <option value="farming">Farming</option>
                      <option value="pension">Pension</option>
                      <option value="other">Other</option>
                    </Select>
                  </FormControl>

                  <FormControl>
                    <FormLabel>Amount (KES)</FormLabel>
                    <NumberInput
                      value={financialData.householdIncome.secondary.amount}
                      onChange={(value) => handleNestedChange('householdIncome', 'secondary', 'amount', value)}
                    >
                      <NumberInputField />
                      <NumberInputStepper>
                        <NumberIncrementStepper />
                        <NumberDecrementStepper />
                      </NumberInputStepper>
                    </NumberInput>
                  </FormControl>

                  <FormControl>
                    <FormLabel>Frequency</FormLabel>
                    <Select
                      value={financialData.householdIncome.secondary.frequency}
                      onChange={(e) => handleNestedChange('householdIncome', 'secondary', 'frequency', e.target.value)}
                    >
                      <option value="monthly">Monthly</option>
                      <option value="annually">Annually</option>
                      <option value="irregular">Irregular</option>
                    </Select>
                  </FormControl>
                </VStack>
              </Box>
            </SimpleGrid>
          </VStack>
        </CardBody>
      </Card>

      {/* Household Information */}
      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <VStack align="stretch" spacing={6}>
            <Heading size="md">Household Information</Heading>
            
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
              <FormControl isRequired>
                <FormLabel>Family Size</FormLabel>
                <NumberInput
                  value={financialData.household.familySize}
                  onChange={(value) => handleChange('household', 'familySize', value)}
                >
                  <NumberInputField />
                  <NumberInputStepper>
                    <NumberIncrementStepper />
                    <NumberDecrementStepper />
                  </NumberInputStepper>
                </NumberInput>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Number of Dependents</FormLabel>
                <NumberInput
                  value={financialData.household.dependents}
                  onChange={(value) => handleChange('household', 'dependents', value)}
                >
                  <NumberInputField />
                  <NumberInputStepper>
                    <NumberIncrementStepper />
                    <NumberDecrementStepper />
                  </NumberInputStepper>
                </NumberInput>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Primary Provider</FormLabel>
                <Select
                  value={financialData.household.primaryProvider}
                  onChange={(e) => handleChange('household', 'primaryProvider', e.target.value)}
                >
                  <option value="">Select provider</option>
                  <option value="father">Father</option>
                  <option value="mother">Mother</option>
                  <option value="guardian">Guardian</option>
                  <option value="self">Self</option>
                  <option value="other">Other</option>
                </Select>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Living Arrangement</FormLabel>
                <Select
                  value={financialData.household.livingArrangement}
                  onChange={(e) => handleChange('household', 'livingArrangement', e.target.value)}
                >
                  <option value="">Select arrangement</option>
                  <option value="owned">Own Home</option>
                  <option value="rented">Rented</option>
                  <option value="relatives">Living with Relatives</option>
                  <option value="hostel">Student Hostel</option>
                  <option value="other">Other</option>
                </Select>
              </FormControl>
            </SimpleGrid>
          </VStack>
        </CardBody>
      </Card>

      {/* Special Circumstances */}
      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <VStack align="stretch" spacing={6}>
            <Heading size="md">Special Circumstances</Heading>

            <FormControl>
              <FormLabel>Orphan Status</FormLabel>
              <RadioGroup
                value={financialData.circumstances.orphanStatus}
                onChange={(value) => handleChange('circumstances', 'orphanStatus', value)}
              >
                <Stack direction="row" spacing={4}>
                  <Radio value="none">None</Radio>
                  <Radio value="single">Single Orphan</Radio>
                  <Radio value="double">Double Orphan</Radio>
                </Stack>
              </RadioGroup>
            </FormControl>

            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
              <VStack align="start" spacing={4}>
                <Checkbox
                  isChecked={financialData.circumstances.disabilities}
                  onChange={(e) => handleChange('circumstances', 'disabilities', e.target.checked)}
                >
                  Living with Disabilities
                </Checkbox>
                <Checkbox
                  isChecked={financialData.circumstances.chronicIllness}
                  onChange={(e) => handleChange('circumstances', 'chronicIllness', e.target.checked)}
                >
                  Chronic Illness in Family
                </Checkbox>
              </VStack>

              <VStack align="start" spacing={4}>
                <Checkbox
                  isChecked={financialData.circumstances.singleParent}
                  onChange={(e) => handleChange('circumstances', 'singleParent', e.target.checked)}
                >
                  Single Parent Household
                </Checkbox>
                <Checkbox
                  isChecked={financialData.circumstances.unemployedParents}
                  onChange={(e) => handleChange('circumstances', 'unemployedParents', e.target.checked)}
                >
                  Unemployed Parents/Guardian
                </Checkbox>
              </VStack>
            </SimpleGrid>

            <FormControl>
              <FormLabel>Additional Details</FormLabel>
              <Textarea
                value={financialData.circumstances.details}
                onChange={(e) => handleChange('circumstances', 'details', e.target.value)}
                placeholder="Please provide any additional information about your circumstances..."
              />
            </FormControl>
          </VStack>
        </CardBody>
      </Card>

      {/* Other Funding Sources */}
      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <VStack align="stretch" spacing={6}>
            <Heading size="md">Other Funding Sources</Heading>

            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
              <VStack align="start" spacing={4}>
                <Checkbox
                  isChecked={financialData.funding.otherBursaries}
                  onChange={(e) => handleChange('funding', 'otherBursaries', e.target.checked)}
                >
                  Receiving Other Bursaries
                </Checkbox>
                {financialData.funding.otherBursaries && (
                  <FormControl>
                    <FormLabel>Bursary Details</FormLabel>
                    <Textarea
                      value={financialData.funding.bursaryDetails}
                      onChange={(e) => handleChange('funding', 'bursaryDetails', e.target.value)}
                      placeholder="Please provide details of other bursaries..."
                    />
                  </FormControl>
                )}
              </VStack>

              <VStack align="start" spacing={4}>
                <Checkbox
                  isChecked={financialData.funding.helb}
                  onChange={(e) => handleChange('funding', 'helb', e.target.checked)}
                >
                  HELB Loan
                </Checkbox>
                {financialData.funding.helb && (
                  <FormControl>
                    <FormLabel>HELB Amount (KES)</FormLabel>
                    <NumberInput
                      value={financialData.funding.helbAmount}
                      onChange={(value) => handleChange('funding', 'helbAmount', value)}
                    >
                      <NumberInputField />
                      <NumberInputStepper>
                        <NumberIncrementStepper />
                        <NumberDecrementStepper />
                      </NumberInputStepper>
                    </NumberInput>
                  </FormControl>
                )}
              </VStack>
            </SimpleGrid>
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
        Save Financial Information
      </Button>
    </VStack>
  );
};

export default KenyanFinancialAssessment; 