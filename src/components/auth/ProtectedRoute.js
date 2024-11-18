import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  Spinner,
  Center,
  VStack,
  Text,
  Button,
  useColorModeValue,
} from '@chakra-ui/react';

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { currentUser, userRole, loading } = useAuth();
  const location = useLocation();
  const bgColor = useColorModeValue('gray.50', 'gray.900');

  if (loading) {
    return (
      <Center h="100vh" bg={bgColor}>
        <VStack spacing={4}>
          <Spinner
            thickness="4px"
            speed="0.65s"
            emptyColor="gray.200"
            color="blue.500"
            size="xl"
          />
          <Text color="gray.600">Loading...</Text>
        </VStack>
      </Center>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && userRole !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  if (typeof children === 'function') {
    return children({ userRole });
  }

  return children;
};

export default ProtectedRoute; 