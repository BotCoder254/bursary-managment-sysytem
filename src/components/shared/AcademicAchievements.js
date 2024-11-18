import {
  VStack,
  HStack,
  Text,
  Button,
  Input,
  IconButton,
  List,
  ListItem,
  useColorModeValue,
} from '@chakra-ui/react';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import { useState } from 'react';

const AcademicAchievements = ({ achievements = [], onChange }) => {
  const [newAchievement, setNewAchievement] = useState('');
  const bgColor = useColorModeValue('gray.50', 'gray.700');

  const handleAdd = () => {
    if (newAchievement.trim()) {
      onChange([...achievements, newAchievement.trim()]);
      setNewAchievement('');
    }
  };

  const handleRemove = (index) => {
    const newAchievements = achievements.filter((_, i) => i !== index);
    onChange(newAchievements);
  };

  return (
    <VStack align="stretch" spacing={4}>
      <HStack>
        <Input
          value={newAchievement}
          onChange={(e) => setNewAchievement(e.target.value)}
          placeholder="Add an achievement"
        />
        <Button
          leftIcon={<FiPlus />}
          onClick={handleAdd}
          isDisabled={!newAchievement.trim()}
        >
          Add
        </Button>
      </HStack>

      <List spacing={2}>
        {achievements.map((achievement, index) => (
          <ListItem
            key={index}
            p={2}
            bg={bgColor}
            borderRadius="md"
          >
            <HStack justify="space-between">
              <Text>{achievement}</Text>
              <IconButton
                icon={<FiTrash2 />}
                variant="ghost"
                colorScheme="red"
                size="sm"
                onClick={() => handleRemove(index)}
              />
            </HStack>
          </ListItem>
        ))}
      </List>
    </VStack>
  );
};

export default AcademicAchievements; 