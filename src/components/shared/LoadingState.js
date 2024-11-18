import {
  Box,
  VStack,
  Spinner,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';

const LoadingState = ({ message = 'Loading...' }) => {
  const bgColor = useColorModeValue('white', 'gray.800');

  return (
    <Box
      position="fixed"
      top={0}
      left={0}
      right={0}
      bottom={0}
      bg={bgColor}
      zIndex={9999}
      display="flex"
      alignItems="center"
      justifyContent="center"
    >
      <VStack spacing={4}>
        <Spinner
          thickness="4px"
          speed="0.65s"
          emptyColor="gray.200"
          color="blue.500"
          size="xl"
        />
        <Text color="gray.600">{message}</Text>
      </VStack>
    </Box>
  );
};

export default LoadingState; 