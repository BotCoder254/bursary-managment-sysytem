import { useState, useEffect } from 'react';
import { db, storage } from '../../firebase/config';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { ref, getDownloadURL } from 'firebase/storage';
import {
  Container,
  VStack,
  HStack,
  Heading,
  Text,
  Card,
  CardBody,
  Button,
  Badge,
  Icon,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  useToast,
  useColorModeValue,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useDisclosure,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  List,
  ListItem,
  ListIcon,
  Box,
  SimpleGrid,
  Divider,
  Textarea,
  Select,
} from '@chakra-ui/react';
import {
  FiDownload,
  FiEye,
  FiCheckCircle,
  FiXCircle,
  FiAlertTriangle,
  FiFileText,
  FiUser,
  FiDollarSign,
  FiBook,
  FiMessageSquare,
} from 'react-icons/fi';
import { formatKES } from '../../utils/currency';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';

const BursaryApplicationReview = ({ bursaryId }) => {
  const [applications, setApplications] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  useEffect(() => {
    fetchApplications();
  }, [bursaryId]);

  const fetchApplications = async () => {
    try {
      const q = query(
        collection(db, 'applications'),
        where('bursaryId', '==', bursaryId)
      );
      const querySnapshot = await getDocs(q);
      const apps = await Promise.all(
        querySnapshot.docs.map(async (doc) => {
          const data = doc.data();
          // Fetch applicant details
          const userDoc = await getDocs(doc(db, 'users', data.userId));
          const userData = userDoc.data();
          return {
            id: doc.id,
            ...data,
            applicant: userData,
          };
        })
      );
      setApplications(apps);
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast({
        title: 'Error loading applications',
        status: 'error',
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (applicationId, status) => {
    try {
      await updateDoc(doc(db, 'applications', applicationId), {
        status,
        feedback,
        reviewedAt: new Date().toISOString(),
      });

      toast({
        title: 'Application status updated',
        status: 'success',
        duration: 3000,
      });

      fetchApplications();
      onClose();
    } catch (error) {
      toast({
        title: 'Error updating status',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
  };

  const downloadAllDocuments = async (application) => {
    try {
      const zip = new JSZip();
      
      // Add application form as PDF
      const formBlob = await generateApplicationPDF(application);
      zip.file('application_form.pdf', formBlob);

      // Add all uploaded documents
      for (const [docType, url] of Object.entries(application.documents)) {
        const response = await fetch(url);
        const blob = await response.blob();
        zip.file(`${docType}.${getFileExtension(url)}`, blob);
      }

      // Generate and save zip file
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `application_${application.id}_documents.zip`);

      toast({
        title: 'Documents downloaded successfully',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Error downloading documents',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
  };

  const exportToExcel = () => {
    const data = applications.map(app => ({
      'Application ID': app.id,
      'Applicant Name': app.applicant?.fullName,
      'Email': app.applicant?.email,
      'Status': app.status,
      'Submitted Date': new Date(app.submittedAt).toLocaleDateString(),
      'Amount Requested': formatKES(app.amountRequested),
      'GPA': app.academicInfo?.currentGPA,
      'Institution': app.academicInfo?.institution,
      'Course': app.academicInfo?.course,
      'Year of Study': app.academicInfo?.yearOfStudy,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Applications');
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const dataBlob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(dataBlob, `bursary_applications_${bursaryId}.xlsx`);
  };

  const renderApplicationDetails = (application) => (
    <VStack spacing={6} align="stretch">
      {/* Personal Information */}
      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <VStack align="stretch" spacing={4}>
            <Heading size="sm">Personal Information</Heading>
            <SimpleGrid columns={2} spacing={4}>
              <Box>
                <Text fontWeight="bold">Full Name</Text>
                <Text>{application.applicant?.fullName}</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Email</Text>
                <Text>{application.applicant?.email}</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Phone</Text>
                <Text>{application.applicant?.phone}</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">ID Number</Text>
                <Text>{application.applicant?.idNumber}</Text>
              </Box>
            </SimpleGrid>
          </VStack>
        </CardBody>
      </Card>

      {/* Academic Information */}
      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <VStack align="stretch" spacing={4}>
            <Heading size="sm">Academic Information</Heading>
            <SimpleGrid columns={2} spacing={4}>
              <Box>
                <Text fontWeight="bold">Institution</Text>
                <Text>{application.academicInfo?.institution}</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Course</Text>
                <Text>{application.academicInfo?.course}</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Current GPA</Text>
                <Text>{application.academicInfo?.currentGPA}</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Year of Study</Text>
                <Text>{application.academicInfo?.currentYear}</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Expected Graduation</Text>
                <Text>{application.academicInfo?.expectedGraduation}</Text>
              </Box>
            </SimpleGrid>
          </VStack>
        </CardBody>
      </Card>

      {/* Financial Information */}
      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <VStack align="stretch" spacing={4}>
            <Heading size="sm">Financial Information</Heading>
            <SimpleGrid columns={2} spacing={4}>
              <Box>
                <Text fontWeight="bold">Monthly Income</Text>
                <Text>{formatKES(application.financialInfo?.monthlyIncome)}</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Monthly Expenses</Text>
                <Text>{formatKES(application.financialInfo?.monthlyExpenses)}</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Number of Dependents</Text>
                <Text>{application.financialInfo?.dependents}</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Other Funding Sources</Text>
                <Text>{application.financialInfo?.otherFunding || 'None'}</Text>
              </Box>
            </SimpleGrid>
          </VStack>
        </CardBody>
      </Card>

      {/* Required Documents */}
      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <VStack align="stretch" spacing={4}>
            <HStack justify="space-between">
              <Heading size="sm">Required Documents</Heading>
              <Button
                leftIcon={<FiDownload />}
                size="sm"
                onClick={() => downloadAllDocuments(application)}
              >
                Download All
              </Button>
            </HStack>
            <Table variant="simple">
              <Thead>
                <Tr>
                  <Th>Document Type</Th>
                  <Th>Status</Th>
                  <Th>Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {Object.entries(application.documents || {}).map(([type, url]) => (
                  <Tr key={type}>
                    <Td>{type}</Td>
                    <Td>
                      <Badge colorScheme="green">Uploaded</Badge>
                    </Td>
                    <Td>
                      <HStack spacing={2}>
                        <Button
                          size="sm"
                          leftIcon={<FiEye />}
                          onClick={() => window.open(url)}
                        >
                          View
                        </Button>
                        <Button
                          size="sm"
                          leftIcon={<FiDownload />}
                          onClick={() => window.open(url)}
                        >
                          Download
                        </Button>
                      </HStack>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </VStack>
        </CardBody>
      </Card>

      {/* Question Responses */}
      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <VStack align="stretch" spacing={4}>
            <Heading size="sm">Application Responses</Heading>
            <List spacing={4}>
              {Object.entries(application.questionResponses || {}).map(([questionId, response]) => {
                const question = application.bursary?.questions?.find(q => q.id === questionId);
                return (
                  <ListItem key={questionId} p={4} bg={highlightColor} borderRadius="md">
                    <Text fontWeight="bold" mb={2}>{question?.text || questionId}</Text>
                    {question?.type === 'file_upload' ? (
                      <Button
                        size="sm"
                        leftIcon={<FiDownload />}
                        onClick={() => window.open(response)}
                      >
                        Download Response File
                      </Button>
                    ) : (
                      <Text>{response}</Text>
                    )}
                  </ListItem>
                );
              })}
            </List>
          </VStack>
        </CardBody>
      </Card>

      {/* Review History */}
      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <VStack align="stretch" spacing={4}>
            <Heading size="sm">Review History</Heading>
            <List spacing={3}>
              {application.reviewHistory?.map((review, index) => (
                <ListItem key={index} p={4} borderWidth="1px" borderRadius="md">
                  <HStack justify="space-between" mb={2}>
                    <Badge colorScheme={review.status === 'approved' ? 'green' : 'red'}>
                      {review.status}
                    </Badge>
                    <Text fontSize="sm" color="gray.600">
                      {new Date(review.timestamp).toLocaleString()}
                    </Text>
                  </HStack>
                  <Text fontWeight="bold">Reviewer: {review.reviewerName}</Text>
                  <Text mt={2}>{review.feedback}</Text>
                </ListItem>
              ))}
            </List>
          </VStack>
        </CardBody>
      </Card>

      {/* Application Timeline */}
      <Card bg={bgColor} borderColor={borderColor}>
        <CardBody>
          <VStack align="stretch" spacing={4}>
            <Heading size="sm">Application Timeline</Heading>
            <List spacing={3}>
              <ListItem>
                <HStack>
                  <Icon as={FiCheckCircle} color="green.500" />
                  <Text fontWeight="bold">Submitted:</Text>
                  <Text>{new Date(application.submittedAt).toLocaleString()}</Text>
                </HStack>
              </ListItem>
              {application.reviewedAt && (
                <ListItem>
                  <HStack>
                    <Icon as={FiCheckCircle} color="blue.500" />
                    <Text fontWeight="bold">Reviewed:</Text>
                    <Text>{new Date(application.reviewedAt).toLocaleString()}</Text>
                  </HStack>
                </ListItem>
              )}
              {application.updatedAt && (
                <ListItem>
                  <HStack>
                    <Icon as={FiCheckCircle} color="purple.500" />
                    <Text fontWeight="bold">Last Updated:</Text>
                    <Text>{new Date(application.updatedAt).toLocaleString()}</Text>
                  </HStack>
                </ListItem>
              )}
            </List>
          </VStack>
        </CardBody>
      </Card>
    </VStack>
  );

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        <HStack justify="space-between">
          <Heading size="lg">Bursary Applications Review</Heading>
          <Button
            leftIcon={<FiDownload />}
            onClick={exportToExcel}
          >
            Export to Excel
          </Button>
        </HStack>

        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <Table variant="simple">
              <Thead>
                <Tr>
                  <Th>Applicant</Th>
                  <Th>Submitted</Th>
                  <Th>Status</Th>
                  <Th>Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {applications.map((application) => (
                  <Tr key={application.id}>
                    <Td>
                      <VStack align="start" spacing={1}>
                        <Text fontWeight="medium">{application.applicant?.fullName}</Text>
                        <Text fontSize="sm" color="gray.600">{application.applicant?.email}</Text>
                      </VStack>
                    </Td>
                    <Td>{new Date(application.submittedAt).toLocaleDateString()}</Td>
                    <Td>
                      <Badge
                        colorScheme={
                          application.status === 'approved' ? 'green' :
                          application.status === 'rejected' ? 'red' :
                          'yellow'
                        }
                      >
                        {application.status}
                      </Badge>
                    </Td>
                    <Td>
                      <HStack spacing={2}>
                        <Button
                          size="sm"
                          leftIcon={<FiEye />}
                          onClick={() => {
                            setSelectedApp(application);
                            onOpen();
                          }}
                        >
                          Review
                        </Button>
                        <Button
                          size="sm"
                          leftIcon={<FiDownload />}
                          onClick={() => downloadAllDocuments(application)}
                        >
                          Download
                        </Button>
                      </HStack>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </CardBody>
        </Card>
      </VStack>

      {/* Application Review Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="6xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Application Review</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedApp && renderApplicationDetails(selectedApp)}
            <Box mt={6}>
              <FormControl>
                <FormLabel>Feedback</FormLabel>
                <Textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Enter feedback for the applicant..."
                />
              </FormControl>
            </Box>
          </ModalBody>
          <ModalFooter>
            <HStack spacing={4}>
              <Button
                colorScheme="green"
                leftIcon={<FiCheckCircle />}
                onClick={() => handleStatusUpdate(selectedApp.id, 'approved')}
              >
                Approve
              </Button>
              <Button
                colorScheme="red"
                leftIcon={<FiXCircle />}
                onClick={() => handleStatusUpdate(selectedApp.id, 'rejected')}
              >
                Reject
              </Button>
              <Button
                colorScheme="yellow"
                leftIcon={<FiMessageSquare />}
                onClick={() => handleStatusUpdate(selectedApp.id, 'needs_revision')}
              >
                Request Revision
              </Button>
            </HStack>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default BursaryApplicationReview; 