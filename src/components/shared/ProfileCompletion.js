import {
  Box,
  VStack,
  HStack,
  Progress,
  Text,
  List,
  ListItem,
  ListIcon,
  useColorModeValue,
} from '@chakra-ui/react';
import { FiCheck, FiX } from 'react-icons/fi';

const ProfileCompletion = ({ profile }) => {
  const sections = {
    personal: ['Basic Information', ['fullName', 'email', 'phone']],
    academic: ['Academic Details', ['institution', 'course', 'gpa']],
    financial: ['Financial Information', ['householdIncome', 'dependents']],
    documents: ['Required Documents', ['transcript', 'idDocument', 'proofOfIncome']],
  };

  const calculateSectionCompletion = (section, fields) => {
    const completed = fields.filter(field => profile[section][field]).length;
    return (completed / fields.length) * 100;
  };

  const getOverallCompletion = () => {
    let total = 0;
    let completed = 0;

    Object.entries(sections).forEach(([section, [_, fields]]) => {
      fields.forEach(field => {
        total++;
        if (profile[section][field]) completed++;
      });
    });

    return (completed / total) * 100;
  };

  return (
    <VStack spacing={4} align="stretch">
      <Box>
        <Text mb={2}>Overall Completion</Text>
        <Progress
          value={getOverallCompletion()}
          size="lg"
          colorScheme={getOverallCompletion() >= 80 ? 'green' : 'orange'}
          hasStripe
        />
      </Box>

      <List spacing={3}>
        {Object.entries(sections).map(([section, [title, fields]]) => {
          const completion = calculateSectionCompletion(section, fields);
          return (
            <ListItem key={section}>
              <HStack justify="space-between">
                <Text>{title}</Text>
                <ListIcon
                  as={completion === 100 ? FiCheck : FiX}
                  color={completion === 100 ? 'green.500' : 'red.500'}
                />
              </HStack>
              <Progress
                value={completion}
                size="sm"
                colorScheme={completion === 100 ? 'green' : 'orange'}
                mt={1}
              />
            </ListItem>
          );
        })}
      </List>
    </VStack>
  );
};

export default ProfileCompletion; 