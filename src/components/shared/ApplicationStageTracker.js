import { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Progress,
  Icon,
  Badge,
  useColorModeValue,
} from '@chakra-ui/react';
import {
  FiCheckCircle,
  FiClock,
  FiAlertTriangle,
  FiXCircle,
} from 'react-icons/fi';

const ApplicationStageTracker = ({ stages = [], currentStage = 1, status = 'pending' }) => {
  const getStageStatus = (stageOrder) => {
    if (status === 'rejected') return 'rejected';
    if (currentStage > stageOrder) return 'completed';
    if (currentStage === stageOrder) return 'current';
    return 'pending';
  };

  const getStageIcon = (status) => {
    switch (status) {
      case 'completed': return FiCheckCircle;
      case 'current': return FiClock;
      case 'rejected': return FiXCircle;
      default: return FiAlertTriangle;
    }
  };

  const getStageColor = (status) => {
    switch (status) {
      case 'completed': return 'green';
      case 'current': return 'blue';
      case 'rejected': return 'red';
      default: return 'gray';
    }
  };

  // Default stages if none provided
  const defaultStages = [
    { name: 'Document Submission', order: 1 },
    { name: 'Application Review', order: 2 },
    { name: 'Financial Assessment', order: 3 },
    { name: 'Final Decision', order: 4 }
  ];

  const displayStages = stages.length > 0 ? stages : defaultStages;

  return (
    <VStack spacing={4} w="100%">
      {displayStages.map((stage, index) => (
        <Box key={index} w="100%">
          <HStack justify="space-between" mb={2}>
            <Text fontWeight="medium">{stage.name}</Text>
            <Badge colorScheme={getStageColor(getStageStatus(stage.order))}>
              <Icon as={getStageIcon(getStageStatus(stage.order))} mr={2} />
              {getStageStatus(stage.order)}
            </Badge>
          </HStack>
          <Progress
            value={getStageStatus(stage.order) === 'completed' ? 100 : 0}
            size="sm"
            colorScheme={getStageColor(getStageStatus(stage.order))}
          />
        </Box>
      ))}
    </VStack>
  );
};

export default ApplicationStageTracker; 