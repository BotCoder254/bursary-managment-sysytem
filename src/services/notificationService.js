import { createStandaloneToast } from '@chakra-ui/react';

const { toast } = createStandaloneToast();

export const notificationService = {
  success: (title, description = '') => {
    toast({
      title,
      description,
      status: 'success',
      duration: 5000,
      isClosable: true,
      position: 'top-right',
    });
  },

  error: (title, description = '') => {
    toast({
      title,
      description,
      status: 'error',
      duration: 7000,
      isClosable: true,
      position: 'top-right',
    });
  },

  warning: (title, description = '') => {
    toast({
      title,
      description,
      status: 'warning',
      duration: 6000,
      isClosable: true,
      position: 'top-right',
    });
  },

  info: (title, description = '') => {
    toast({
      title,
      description,
      status: 'info',
      duration: 5000,
      isClosable: true,
      position: 'top-right',
    });
  },

  loading: (title, description = '') => {
    return toast({
      title,
      description,
      status: 'loading',
      duration: null,
      isClosable: false,
      position: 'top-right',
    });
  },

  handleFirestoreError: (error) => {
    let message = 'An error occurred';

    if (error.code === 'failed-precondition') {
      message = 'This operation requires an index. Please wait while we create it.';
    } else if (error.code === 'permission-denied') {
      message = 'You do not have permission to perform this operation.';
    } else if (error.code === 'not-found') {
      message = 'The requested resource was not found.';
    }

    notificationService.error('Error', message);
    console.error('Detailed error:', error);
  },
}; 