import { useState } from 'react';
import {
  VStack,
  HStack,
  Box,
  Text,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Select,
  Progress,
  Badge,
  Icon,
  useToast,
  FormErrorMessage,
  Radio,
  RadioGroup,
  Stack,
  Divider,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
} from '@chakra-ui/react';
import { FiUpload, FiCheck, FiAlertTriangle } from 'react-icons/fi';
import { documentService } from '../../services/documentService';
import { formatKES } from '../../utils/currency';

const BursaryApplicationForm = ({ bursary, currentUser, onSubmit }) => {
  const [formData, setFormData] = useState({
    documents: {},
    questionResponses: {},
  });

  const [uploadProgress, setUploadProgress] = useState({});
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const handleInputChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleQuestionResponse = (questionId, value) => {
    setFormData(prev => ({
      ...prev,
      questionResponses: {
        ...prev.questionResponses,
        [questionId]: value
      }
    }));
  };

  const handleFileUpload = async (docType, file) => {
    if (!file) return;

    const docConfig = bursary.requiredDocuments.find(doc => doc.name === docType);
    
    // Validate file format
    const fileExt = file.name.split('.').pop().toLowerCase();
    if (!docConfig.format.includes(fileExt.toUpperCase())) {
      setErrors(prev => ({
        ...prev,
        [docType]: `Invalid format. Allowed: ${docConfig.format.join(', ')}`
      }));
      return;
    }

    // Validate file size
    if (file.size > docConfig.maxSize * 1024 * 1024) {
      setErrors(prev => ({
        ...prev,
        [docType]: `File too large. Max size: ${docConfig.maxSize}MB`
      }));
      return;
    }

    try {
      setUploadProgress(prev => ({ ...prev, [docType]: 0 }));
      
      const url = await documentService.uploadDocument(
        currentUser.uid,
        bursary.id,
        docType,
        file,
        (progress) => setUploadProgress(prev => ({ ...prev, [docType]: progress }))
      );

      setFormData(prev => ({
        ...prev,
        documents: {
          ...prev.documents,
          [docType]: url
        }
      }));

      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[docType];
        return newErrors;
      });
    } catch (error) {
      toast({
        title: 'Error uploading document',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Only validate required documents specified by admin
    bursary.requiredDocuments.forEach(doc => {
      if (doc.required && !formData.documents[doc.name]) {
        newErrors[doc.name] = `${doc.name} is required`;
      }
    });

    // Only validate questions specified by admin
    bursary.questions.forEach(question => {
      if (question.required) {
        if (!formData.questionResponses[question.id]) {
          newErrors[`question_${question.id}`] = 'This question requires an answer';
        } else if (question.type === 'file_upload' && !formData.documents[`question_${question.id}`]) {
          newErrors[`question_${question.id}`] = 'File upload is required';
        }
      }
    });

    // Show validation summary if there are errors
    if (Object.keys(newErrors).length > 0) {
      const missingFields = Object.keys(newErrors).map(key => {
        if (key.startsWith('question_')) {
          const question = bursary.questions.find(q => q.id === key.replace('question_', ''));
          return question ? question.text : key;
        }
        return key;
      });

      toast({
        title: 'Validation Error',
        description: `Please complete the following fields: ${missingFields.join(', ')}`,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const checkUploadProgress = () => {
    const inProgress = Object.values(uploadProgress).some(progress => progress > 0 && progress < 100);
    if (inProgress) {
      toast({
        title: 'Upload in Progress',
        description: 'Please wait for all documents to finish uploading',
        status: 'warning',
        duration: 3000,
      });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check if slots are available
    if (bursary.applicationsCount >= bursary.maxApplicants) {
      toast({
        title: 'No Available Slots',
        description: 'This bursary has reached its maximum number of applications',
        status: 'warning',
        duration: 5000,
      });
      return;
    }

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      // Create application data
      const applicationData = {
        bursaryId: bursary.id,
        userId: currentUser.uid,
        status: 'pending',
        submittedAt: new Date().toISOString(),
        currentStage: 1,
        documents: formData.documents,
        questionResponses: formData.questionResponses,
        feedback: '',
        updatedAt: new Date().toISOString(),
      };

      // Submit application
      await onSubmit(applicationData);

      toast({
        title: 'Application Submitted',
        description: 'Your application has been submitted successfully',
        status: 'success',
        duration: 5000,
      });
    } catch (error) {
      toast({
        title: 'Error submitting application',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderQuestionInput = (question) => {
    switch (question.type) {
      case 'text':
        return (
          <Textarea
            value={formData.questionResponses[question.id] || ''}
            onChange={(e) => handleQuestionResponse(question.id, e.target.value)}
            placeholder="Enter your answer"
            isInvalid={!!errors[`question_${question.id}`]}
          />
        );

      case 'multiple_choice':
        return (
          <RadioGroup
            value={formData.questionResponses[question.id] || ''}
            onChange={(value) => handleQuestionResponse(question.id, value)}
          >
            <Stack>
              {question.options.map((option, index) => (
                <Radio key={index} value={option}>
                  {option}
                </Radio>
              ))}
            </Stack>
          </RadioGroup>
        );

      case 'file_upload':
        return (
          <Box>
            <input
              type="file"
              id={`file-${question.id}`}
              style={{ display: 'none' }}
              accept={question.fileSpecs.formats.map(f => `.${f.toLowerCase()}`).join(',')}
              onChange={(e) => handleFileUpload(`question_${question.id}`, e.target.files[0])}
            />
            <Button
              as="label"
              htmlFor={`file-${question.id}`}
              leftIcon={<FiUpload />}
              colorScheme="blue"
              variant="outline"
            >
              Upload File
            </Button>
            {formData.documents[`question_${question.id}`] && (
              <Badge ml={2} colorScheme="green">
                <Icon as={FiCheck} mr={1} />
                Uploaded
              </Badge>
            )}
            <Text fontSize="sm" color="gray.500" mt={1}>
              Accepted formats: {question.fileSpecs.formats.join(', ')} (Max: {question.fileSpecs.maxSize}MB)
            </Text>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <VStack spacing={8} align="stretch">
        <Alert status="info">
          <AlertIcon />
          <Box>
            <AlertTitle>Application Requirements</AlertTitle>
            <AlertDescription>
              Please ensure you complete all required fields and upload necessary documents.
              <Text mt={2}>Bursary Amount: {formatKES(bursary.amount)}</Text>
            </AlertDescription>
          </Box>
        </Alert>

        <Alert status="info" mb={4}>
          <AlertIcon />
          <Box>
            <AlertTitle>Available Slots</AlertTitle>
            <AlertDescription>
              {bursary.maxApplicants - bursary.applicationsCount} out of {bursary.maxApplicants} slots remaining
            </AlertDescription>
          </Box>
        </Alert>

        {/* Required Documents */}
        {bursary.requiredDocuments.length > 0 && (
          <Box>
            <Text fontWeight="bold" mb={4}>Required Documents</Text>
            <VStack spacing={4} align="stretch">
              {bursary.requiredDocuments.map((doc) => (
                <FormControl
                  key={doc.name}
                  isRequired={doc.required}
                  isInvalid={!!errors[doc.name]}
                >
                  <FormLabel>{doc.name}</FormLabel>
                  <Text fontSize="sm" color="gray.600" mb={2}>
                    {doc.description}
                  </Text>
                  <HStack>
                    <input
                      type="file"
                      id={`file-${doc.name}`}
                      style={{ display: 'none' }}
                      accept={doc.format.map(f => `.${f.toLowerCase()}`).join(',')}
                      onChange={(e) => handleFileUpload(doc.name, e.target.files[0])}
                    />
                    <Button
                      as="label"
                      htmlFor={`file-${doc.name}`}
                      leftIcon={<FiUpload />}
                      colorScheme="blue"
                      variant="outline"
                    >
                      Upload
                    </Button>
                    {formData.documents[doc.name] && (
                      <Badge colorScheme="green">
                        <Icon as={FiCheck} mr={1} />
                        Uploaded
                      </Badge>
                    )}
                  </HStack>
                  <FormErrorMessage>{errors[doc.name]}</FormErrorMessage>
                </FormControl>
              ))}
            </VStack>
          </Box>
        )}

        {/* Custom Questions */}
        {bursary.questions.length > 0 && (
          <Box>
            <Text fontWeight="bold" mb={4}>Application Questions</Text>
            <VStack spacing={6} align="stretch">
              {bursary.questions.map((question) => (
                <FormControl
                  key={question.id}
                  isRequired={question.required}
                  isInvalid={!!errors[`question_${question.id}`]}
                >
                  <FormLabel>{question.text}</FormLabel>
                  {renderQuestionInput(question)}
                  <FormErrorMessage>
                    {errors[`question_${question.id}`]}
                  </FormErrorMessage>
                </FormControl>
              ))}
            </VStack>
          </Box>
        )}

        <Button
          type="submit"
          colorScheme="blue"
          size="lg"
          isLoading={isSubmitting}
          loadingText="Submitting..."
        >
          Submit Application
        </Button>
      </VStack>
    </form>
  );
};

export default BursaryApplicationForm; 