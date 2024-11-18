import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../firebase/config';
import { collection, getDocs, query, onSnapshot, where, orderBy } from 'firebase/firestore';
import { notificationService } from '../../services/notificationService';
import {
  Container,
  VStack,
  Heading,
  Text,
  Card,
  CardBody,
  SimpleGrid,
  HStack,
  Badge,
  Icon,
  Button,
  Box,
  Flex,
  Select,
  RangeSlider,
  RangeSliderTrack,
  RangeSliderFilledTrack,
  RangeSliderThumb,
  InputGroup,
  Input,
  InputLeftElement,
  Tag,
  TagLabel,
  TagCloseButton,
  Wrap,
  WrapItem,
  useColorModeValue,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useDisclosure,
  List,
  ListItem,
  ListIcon,
  Divider,
  Tooltip,
  Progress,
} from '@chakra-ui/react';
import {
  FiSearch,
  FiFilter,
  FiDollarSign,
  FiCalendar,
  FiBook,
  FiAward,
  FiCheckCircle,
  FiInfo,
  FiUser,
  FiTarget,
  FiClipboard,
  FiExternalLink,
} from 'react-icons/fi';

const BursaryListings = () => {
  const { currentUser } = useAuth();
  const [bursaries, setBursaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBursary, setSelectedBursary] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [filters, setFilters] = useState({
    searchTerm: '',
    field: 'all',
    academicLevel: 'all',
    amountRange: [0, 50000],
    deadline: 'all',
  });
  const [activeFilters, setActiveFilters] = useState([]);

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const highlightColor = useColorModeValue('blue.50', 'blue.900');

  useEffect(() => {
    const bursariesRef = collection(db, 'bursaries');
    const q = query(
      bursariesRef,
      where('status', '==', 'active'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const bursariesData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setBursaries(bursariesData);
        setLoading(false);

        // Notify about new bursaries
        snapshot.docChanges().forEach((change) => {
          if (change.type === 'added' && !loading) {
            notificationService.info(
              'New Bursary Available',
              `${change.doc.data().name} has been added`
            );
          }
        });
      },
      (error) => {
        console.error('Error fetching bursaries:', error);
        notificationService.error(
          'Error loading bursaries',
          error.message
        );
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const addFilter = (type, value, label) => {
    setActiveFilters([...activeFilters, { type, value, label }]);
  };

  const removeFilter = (index) => {
    setActiveFilters(activeFilters.filter((_, i) => i !== index));
  };

  const getFilteredBursaries = () => {
    return bursaries.filter(bursary => {
      const matchesSearch = bursary.name.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
                          bursary.description.toLowerCase().includes(filters.searchTerm.toLowerCase());
      const matchesField = filters.field === 'all' || bursary.field === filters.field;
      const matchesLevel = filters.academicLevel === 'all' || bursary.academicLevel === filters.academicLevel;
      const matchesAmount = bursary.amount >= filters.amountRange[0] && bursary.amount <= filters.amountRange[1];
      const matchesDeadline = filters.deadline === 'all' || 
                             (filters.deadline === 'upcoming' && new Date(bursary.deadline) > new Date());
      
      return matchesSearch && matchesField && matchesLevel && matchesAmount && matchesDeadline;
    });
  };

  const handleViewDetails = (bursary) => {
    setSelectedBursary(bursary);
    onOpen();
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const renderBursaryCard = (bursary) => (
    <Card
      key={bursary.id}
      bg={bgColor}
      borderColor={borderColor}
      _hover={{ transform: 'translateY(-4px)', shadow: 'md' }}
      transition="all 0.2s"
    >
      <CardBody>
        <VStack align="stretch" spacing={4}>
          <HStack justify="space-between">
            <Heading size="md">{bursary.name}</Heading>
            <Badge
              colorScheme={new Date(bursary.deadline) > new Date() ? 'green' : 'red'}
              variant="solid"
              px={2}
              py={1}
              borderRadius="full"
            >
              {new Date(bursary.deadline) > new Date() ? 'Open' : 'Closed'}
            </Badge>
          </HStack>

          <Text noOfLines={2} color="gray.600">
            {bursary.description}
          </Text>

          <Wrap spacing={2}>
            <WrapItem>
              <Badge colorScheme="blue">
                <Icon as={FiDollarSign} mr={1} />
                ${bursary.amount.toLocaleString()}
              </Badge>
            </WrapItem>
            <WrapItem>
              <Badge colorScheme="purple">
                <Icon as={FiBook} mr={1} />
                {bursary.field}
              </Badge>
            </WrapItem>
            <WrapItem>
              <Badge colorScheme="orange">
                <Icon as={FiCalendar} mr={1} />
                Deadline: {formatDate(bursary.deadline)}
              </Badge>
            </WrapItem>
          </Wrap>

          <Divider />

          <HStack justify="space-between">
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<FiInfo />}
              onClick={() => handleViewDetails(bursary)}
            >
              View Details
            </Button>
            <Button
              colorScheme="blue"
              size="sm"
              rightIcon={<FiAward />}
              isDisabled={new Date(bursary.deadline) <= new Date()}
              onClick={() => {/* Handle application */}}
            >
              Apply Now
            </Button>
          </HStack>
        </VStack>
      </CardBody>
    </Card>
  );

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        <Box>
          <Heading size="lg" mb={2}>Available Bursaries</Heading>
          <Text color="gray.600">Browse and apply for available funding opportunities</Text>
        </Box>

        {/* Filters Section */}
        <Card bg={bgColor} borderColor={borderColor}>
          <CardBody>
            <VStack spacing={6}>
              <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4} w="100%">
                <InputGroup>
                  <InputLeftElement children={<FiSearch color="gray.500" />} />
                  <Input
                    placeholder="Search bursaries..."
                    value={filters.searchTerm}
                    onChange={(e) => setFilters({ ...filters, searchTerm: e.target.value })}
                  />
                </InputGroup>

                <Select
                  value={filters.field}
                  onChange={(e) => {
                    setFilters({ ...filters, field: e.target.value });
                    if (e.target.value !== 'all') {
                      addFilter('field', e.target.value, `Field: ${e.target.value}`);
                    }
                  }}
                  placeholder="Select Field"
                >
                  <option value="all">All Fields</option>
                  <option value="engineering">Engineering</option>
                  <option value="medicine">Medicine</option>
                  <option value="business">Business</option>
                  <option value="arts">Arts & Humanities</option>
                  <option value="science">Science</option>
                </Select>

                <Select
                  value={filters.academicLevel}
                  onChange={(e) => {
                    setFilters({ ...filters, academicLevel: e.target.value });
                    if (e.target.value !== 'all') {
                      addFilter('level', e.target.value, `Level: ${e.target.value}`);
                    }
                  }}
                  placeholder="Academic Level"
                >
                  <option value="all">All Levels</option>
                  <option value="undergraduate">Undergraduate</option>
                  <option value="postgraduate">Postgraduate</option>
                  <option value="doctorate">Doctorate</option>
                </Select>
              </SimpleGrid>

              <Box w="100%" px={4}>
                <Text mb={2}>Amount Range: ${filters.amountRange[0]} - ${filters.amountRange[1]}</Text>
                <RangeSlider
                  defaultValue={[0, 50000]}
                  min={0}
                  max={50000}
                  step={1000}
                  onChange={(val) => setFilters({ ...filters, amountRange: val })}
                >
                  <RangeSliderTrack>
                    <RangeSliderFilledTrack />
                  </RangeSliderTrack>
                  <RangeSliderThumb index={0} />
                  <RangeSliderThumb index={1} />
                </RangeSlider>
              </Box>

              {activeFilters.length > 0 && (
                <Wrap>
                  {activeFilters.map((filter, index) => (
                    <WrapItem key={index}>
                      <Tag
                        size="md"
                        borderRadius="full"
                        variant="subtle"
                        colorScheme="blue"
                      >
                        <TagLabel>{filter.label}</TagLabel>
                        <TagCloseButton onClick={() => removeFilter(index)} />
                      </Tag>
                    </WrapItem>
                  ))}
                </Wrap>
              )}
            </VStack>
          </CardBody>
        </Card>

        {/* Bursary Listings */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
          {getFilteredBursaries().map(renderBursaryCard)}
        </SimpleGrid>

        {/* Bursary Details Modal */}
        <Modal isOpen={isOpen} onClose={onClose} size="xl">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>{selectedBursary?.name}</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <VStack align="stretch" spacing={4}>
                <Text>{selectedBursary?.description}</Text>

                <Box bg={highlightColor} p={4} borderRadius="md">
                  <Heading size="sm" mb={3}>Requirements</Heading>
                  <List spacing={2}>
                    {selectedBursary?.requirements?.map((req, index) => (
                      <ListItem key={index}>
                        <ListIcon as={FiCheckCircle} color="green.500" />
                        {req}
                      </ListItem>
                    ))}
                  </List>
                </Box>

                <SimpleGrid columns={2} spacing={4}>
                  <Box>
                    <Text fontWeight="bold" mb={1}>Amount</Text>
                    <HStack>
                      <Icon as={FiDollarSign} />
                      <Text>${selectedBursary?.amount?.toLocaleString()}</Text>
                    </HStack>
                  </Box>
                  <Box>
                    <Text fontWeight="bold" mb={1}>Deadline</Text>
                    <HStack>
                      <Icon as={FiCalendar} />
                      <Text>{selectedBursary?.deadline && formatDate(selectedBursary.deadline)}</Text>
                    </HStack>
                  </Box>
                  <Box>
                    <Text fontWeight="bold" mb={1}>Field of Study</Text>
                    <HStack>
                      <Icon as={FiBook} />
                      <Text>{selectedBursary?.field}</Text>
                    </HStack>
                  </Box>
                  <Box>
                    <Text fontWeight="bold" mb={1}>Academic Level</Text>
                    <HStack>
                      <Icon as={FiTarget} />
                      <Text>{selectedBursary?.academicLevel}</Text>
                    </HStack>
                  </Box>
                </SimpleGrid>
              </VStack>
            </ModalBody>
            <ModalFooter>
              <Button variant="ghost" mr={3} onClick={onClose}>
                Close
              </Button>
              <Button
                colorScheme="blue"
                rightIcon={<FiAward />}
                isDisabled={selectedBursary && new Date(selectedBursary.deadline) <= new Date()}
                onClick={() => {/* Handle application */}}
              >
                Apply Now
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </VStack>
    </Container>
  );
};

export default BursaryListings; 