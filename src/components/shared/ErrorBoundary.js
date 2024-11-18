import React from 'react';
import {
  Box,
  VStack,
  Heading,
  Text,
  Button,
} from '@chakra-ui/react';
import { FiAlertTriangle, FiRefreshCcw } from 'react-icons/fi';

// Create a functional component for the error UI
const ErrorFallback = ({ onReset }) => {
  return (
    <Box
      minH="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
    >
      <VStack spacing={6} p={8} textAlign="center">
        <FiAlertTriangle size={50} color="red" />
        <Heading size="lg">Oops! Something went wrong</Heading>
        <Text color="gray.600">
          We apologize for the inconvenience. Please try again.
        </Text>
        <Button
          leftIcon={<FiRefreshCcw />}
          colorScheme="blue"
          onClick={onReset}
        >
          Retry
        </Button>
      </VStack>
    </Box>
  );
};

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return <ErrorFallback onReset={this.handleReset} />;
    }

    return this.props.children;
  }
}

export default ErrorBoundary; 