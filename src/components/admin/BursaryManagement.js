import { useState, useEffect } from 'react';
import { db, storage } from '../../firebase/config';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  getDocs, 
  deleteDoc, 
  query, 
  onSnapshot, 
  orderBy 
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytes, 
  getDownloadURL 
} from 'firebase/storage';

import {

  Container,

  VStack,

  Heading,

  Text,

  Card,

  CardBody,

  SimpleGrid,

  Button,

  useDisclosure,

  Modal,

  ModalOverlay,

  ModalContent,

  ModalHeader,

  ModalBody,

  ModalFooter,

  ModalCloseButton,

  FormControl,

  FormLabel,

  Input,

  Textarea,

  Select,

  NumberInput,

  NumberInputField,

  NumberInputStepper,

  NumberIncrementStepper,

  NumberDecrementStepper,

  HStack,

  Badge,

  Icon,

  Box,

  useToast,

  useColorModeValue,

  Table,

  Thead,

  Tbody,

  Tr,

  Th,

  Td,

  Menu,

  MenuButton,

  MenuList,

  MenuItem,

  Progress,

  InputGroup,

  InputLeftElement,

  Tag,

  TagLabel,

  TagCloseButton,

  Checkbox,

  IconButton,

  List,

  ListItem,

} from '@chakra-ui/react';

import {

  FiPlus,

  FiEdit2,

  FiArchive,

  FiTrash2,

  FiMoreVertical,

  FiCalendar,

  FiDollarSign,

  FiUsers,

  FiSearch,

  FiFilter,

  FiCheck,

  FiX,

} from 'react-icons/fi';

import { formatKES } from '../../utils/currency';



const BursaryManagement = () => {

  const { isOpen, onOpen, onClose } = useDisclosure();

  const [bursaries, setBursaries] = useState([]);

  const [selectedBursary, setSelectedBursary] = useState(null);

  const [loading, setLoading] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');

  const [filter, setFilter] = useState('all');

  const toast = useToast();



  const bgColor = useColorModeValue('white', 'gray.800');

  const borderColor = useColorModeValue('gray.200', 'gray.700');



  const [formData, setFormData] = useState({

    name: '',

    description: '',

    amount: 0,

    deadline: '',

    field: '',

    academicLevel: '',

    maxApplicants: 0,

    status: 'active',

    requirements: [],

    requiredDocuments: [

      {

        name: 'KCSE Certificate',

        description: 'Upload your KCSE certificate',

        required: true,

        format: ['PDF', 'JPG'],

        maxSize: 5,

      }

    ],

    eligibilityCriteria: [

      'Must be a Kenyan citizen',

      'Must have completed KCSE',

      'Must demonstrate financial need'

    ],

    applicationStages: [

      {

        name: 'Document Submission',

        order: 1,

        required: true

      }

    ],

    verificationRequirements: {

      academicVerification: true,

      financialVerification: true,

      identityVerification: true

    },

    questions: [],

    minimumGPA: 0,

    applicationsCount: 0,

    availableSlots: 0,

  });



  const fetchBursaries = async () => {

    try {

      const querySnapshot = await getDocs(collection(db, 'bursaries'));

      const bursariesData = querySnapshot.docs.map(doc => ({

        id: doc.id,

        ...doc.data()

      }));

      setBursaries(bursariesData);

    } catch (error) {

      console.error('Error fetching bursaries:', error);

      toast({

        title: 'Error fetching bursaries',

        description: error.message,

        status: 'error',

        duration: 5000,

      });

    } finally {

      setLoading(false);

    }

  };



  useEffect(() => {

    fetchBursaries();

  }, []);



  const handleSubmit = async (e) => {

    e.preventDefault();

    setLoading(true);

    try {

      const bursaryData = {

        ...formData,

        createdAt: new Date().toISOString(),

        updatedAt: new Date().toISOString(),

        applicationsCount: 0,

        availableSlots: formData.maxApplicants,

      };

      if (selectedBursary) {

        await updateDoc(doc(db, 'bursaries', selectedBursary.id), bursaryData);

        toast({

          title: 'Bursary updated successfully',

          status: 'success',

          duration: 3000,

        });

      } else {

        await addDoc(collection(db, 'bursaries'), bursaryData);

        toast({

          title: 'Bursary created successfully',

          status: 'success',

          duration: 3000,

        });

      }

      onClose();

      fetchBursaries();

    } catch (error) {

      toast({

        title: 'Error',

        description: error.message,

        status: 'error',

        duration: 5000,

      });

    }

    setLoading(false);

  };



  const handleArchive = async (bursaryId) => {

    try {

      await updateDoc(doc(db, 'bursaries', bursaryId), {

        status: 'archived'

      });

      fetchBursaries();

      toast({

        title: 'Bursary archived',

        status: 'info',

        duration: 3000,

      });

    } catch (error) {

      toast({

        title: 'Error archiving bursary',

        status: 'error',

        duration: 3000,

      });

    }

  };



  const handleDelete = async (bursaryId) => {

    if (window.confirm('Are you sure you want to delete this bursary?')) {

      try {

        await deleteDoc(doc(db, 'bursaries', bursaryId));

        fetchBursaries();

        toast({

          title: 'Bursary deleted',

          status: 'success',

          duration: 3000,

        });

      } catch (error) {

        toast({

          title: 'Error deleting bursary',

          status: 'error',

          duration: 3000,

        });

      }

    }

  };



  const getStatusColor = (status) => {

    const colors = {

      active: 'green',

      archived: 'gray',

      draft: 'yellow',

    };

    return colors[status] || 'gray';

  };



  const filteredBursaries = bursaries.filter(bursary => {

    const matchesSearch = bursary.name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter = filter === 'all' || bursary.status === filter;

    return matchesSearch && matchesFilter;

  });



  const handleAddDocument = () => {

    setFormData(prev => ({

      ...prev,

      requiredDocuments: [

        ...prev.requiredDocuments,

        {

          name: '',

          description: '',

          required: true,

          format: ['PDF'],

          maxSize: 5

        }

      ]

    }));

  };



  const handleTemplateUpload = async (file) => {

    try {

      const storageRef = ref(storage, `templates/${file.name}`);

      await uploadBytes(storageRef, file);

      const url = await getDownloadURL(storageRef);

      

      setFormData(prev => ({

        ...prev,

        documentTemplates: [...prev.documentTemplates, { name: file.name, url }]

      }));

    } catch (error) {

      toast({

        title: 'Error uploading template',

        description: error.message,

        status: 'error',

        duration: 5000,

      });

    }

  };



  return (

    <Container maxW="container.xl" py={8}>

      <VStack spacing={8} align="stretch">

        <HStack justify="space-between">

          <Box>

            <Heading size="lg" mb={2}>Bursary Management</Heading>

            <Text color="gray.600">Create and manage bursary opportunities</Text>

          </Box>

          <Button

            colorScheme="blue"

            leftIcon={<FiPlus />}

            onClick={() => {

              setSelectedBursary(null);

              setFormData({

                name: '',

                description: '',

                amount: 0,

                deadline: '',

                field: '',

                academicLevel: '',

                maxApplicants: 0,

                status: 'active',

                requirements: [],

                requiredDocuments: [],

                eligibilityCriteria: [],

                applicationStages: [],

                verificationRequirements: {

                  academicVerification: true,

                  financialVerification: true,

                  identityVerification: true

                },

                questions: [],

                minimumGPA: 0,

                applicationsCount: 0,

                availableSlots: 0,

              });

              onOpen();

            }}

          >

            Create Bursary

          </Button>

        </HStack>



        {/* Filters */}

        <Card bg={bgColor} borderColor={borderColor}>

          <CardBody>

            <HStack spacing={4}>

              <InputGroup maxW="300px">

                <InputLeftElement children={<FiSearch color="gray.500" />} />

                <Input

                  placeholder="Search bursaries..."

                  value={searchTerm}

                  onChange={(e) => setSearchTerm(e.target.value)}

                />

              </InputGroup>

              <Select

                maxW="200px"

                value={filter}

                onChange={(e) => setFilter(e.target.value)}

              >

                <option value="all">All Status</option>

                <option value="active">Active</option>

                <option value="archived">Archived</option>

                <option value="draft">Draft</option>

              </Select>

            </HStack>

          </CardBody>

        </Card>



        {/* Bursaries Table */}

        <Card bg={bgColor} borderColor={borderColor}>

          <CardBody>

            <Table variant="simple">

              <Thead>

                <Tr>

                  <Th>Bursary Name</Th>

                  <Th>Amount</Th>

                  <Th>Deadline</Th>

                  <Th>Applications</Th>

                  <Th>Status</Th>

                  <Th>Actions</Th>

                </Tr>

              </Thead>

              <Tbody>

                {filteredBursaries.map((bursary) => (

                  <Tr key={bursary.id}>

                    <Td>

                      <VStack align="start" spacing={1}>

                        <Text fontWeight="medium">{bursary.name}</Text>

                        <Text fontSize="sm" color="gray.600" noOfLines={1}>

                          {bursary.description}

                        </Text>

                      </VStack>

                    </Td>

                    <Td>

                      <HStack>

                        <Icon as={FiDollarSign} color="green.500" />

                        <Text>{formatKES(bursary.amount)}</Text>

                      </HStack>

                    </Td>

                    <Td>

                      <HStack>

                        <Icon as={FiCalendar} color="blue.500" />

                        <Text>{new Date(bursary.deadline).toLocaleDateString()}</Text>

                      </HStack>

                    </Td>

                    <Td>

                      <HStack>

                        <Icon as={FiUsers} color="purple.500" />

                        <Text>

                          {bursary.applicationsCount || 0}/{bursary.maxApplicants} slots filled

                        </Text>

                      </HStack>

                    </Td>

                    <Td>

                      <Badge colorScheme={getStatusColor(bursary.status)}>

                        {bursary.status}

                      </Badge>

                    </Td>

                    <Td>

                      <Menu>

                        <MenuButton

                          as={Button}

                          variant="ghost"

                          size="sm"

                          rightIcon={<FiMoreVertical />}

                        >

                          Actions

                        </MenuButton>

                        <MenuList>

                          <MenuItem

                            icon={<FiEdit2 />}

                            onClick={() => {

                              setSelectedBursary(bursary);

                              setFormData(bursary);

                              onOpen();

                            }}

                          >

                            Edit

                          </MenuItem>

                          <MenuItem

                            icon={<FiArchive />}

                            onClick={() => handleArchive(bursary.id)}

                          >

                            Archive

                          </MenuItem>

                          <MenuItem

                            icon={<FiTrash2 />}

                            color="red.500"

                            onClick={() => handleDelete(bursary.id)}

                          >

                            Delete

                          </MenuItem>

                        </MenuList>

                      </Menu>

                    </Td>

                  </Tr>

                ))}

              </Tbody>

            </Table>

          </CardBody>

        </Card>

      </VStack>



      {/* Create/Edit Modal */}

      <Modal isOpen={isOpen} onClose={onClose} size="xl">

        <ModalOverlay />

        <ModalContent>

          <ModalHeader>

            {selectedBursary ? 'Edit Bursary' : 'Create New Bursary'}

          </ModalHeader>

          <ModalCloseButton />

          <form onSubmit={handleSubmit}>

            <ModalBody>

              <VStack spacing={4}>

                <FormControl isRequired>

                  <FormLabel>Bursary Name</FormLabel>

                  <Input

                    value={formData.name}

                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}

                    placeholder="Enter bursary name"

                  />

                </FormControl>



                <FormControl isRequired>

                  <FormLabel>Description</FormLabel>

                  <Textarea

                    value={formData.description}

                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}

                    placeholder="Enter bursary description"

                  />

                </FormControl>



                <SimpleGrid columns={2} spacing={4} w="100%">

                  <FormControl isRequired>

                    <FormLabel>Amount</FormLabel>

                    <NumberInput

                      value={formData.amount}

                      onChange={(value) => setFormData({ ...formData, amount: Number(value) })}

                      min={0}

                    >

                      <NumberInputField />

                      <NumberInputStepper>

                        <NumberIncrementStepper />

                        <NumberDecrementStepper />

                      </NumberInputStepper>

                    </NumberInput>

                  </FormControl>



                  <FormControl isRequired>

                    <FormLabel>Deadline</FormLabel>

                    <Input

                      type="date"

                      value={formData.deadline}

                      onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}

                    />

                  </FormControl>



                  <FormControl isRequired>

                    <FormLabel>Field of Study</FormLabel>

                    <Select

                      value={formData.field}

                      onChange={(e) => setFormData({ ...formData, field: e.target.value })}

                    >

                      <option value="">Select field</option>

                      <option value="engineering">Engineering</option>

                      <option value="medicine">Medicine</option>

                      <option value="business">Business</option>

                      <option value="arts">Arts & Humanities</option>

                      <option value="science">Science</option>

                    </Select>

                  </FormControl>



                  <FormControl isRequired>

                    <FormLabel>Academic Level</FormLabel>

                    <Select

                      value={formData.academicLevel}

                      onChange={(e) => setFormData({ ...formData, academicLevel: e.target.value })}

                    >

                      <option value="">Select level</option>

                      <option value="undergraduate">Undergraduate</option>

                      <option value="postgraduate">Postgraduate</option>

                      <option value="doctorate">Doctorate</option>

                    </Select>

                  </FormControl>



                  <FormControl isRequired>

                    <FormLabel>Number of Available Slots</FormLabel>

                    <NumberInput

                      value={formData.maxApplicants}

                      onChange={(value) => setFormData({ ...formData, maxApplicants: parseInt(value) })}

                      min={1}

                    >

                      <NumberInputField placeholder="Enter number of available slots" />

                      <NumberInputStepper>

                        <NumberIncrementStepper />

                        <NumberDecrementStepper />

                      </NumberInputStepper>

                    </NumberInput>

                  </FormControl>



                  <FormControl isRequired>

                    <FormLabel>Minimum GPA Requirement</FormLabel>

                    <NumberInput

                      value={formData.minimumGPA}

                      onChange={(value) => setFormData({ ...formData, minimumGPA: parseFloat(value) })}

                      min={0}

                      max={4}

                      step={0.1}

                    >

                      <NumberInputField placeholder="Enter minimum GPA required" />

                      <NumberInputStepper>

                        <NumberIncrementStepper />

                        <NumberDecrementStepper />

                      </NumberInputStepper>

                    </NumberInput>

                  </FormControl>

                </SimpleGrid>



                <FormControl>

                  <FormLabel>Requirements</FormLabel>

                  <VStack align="stretch">

                    <HStack>

                      <Input

                        placeholder="Add requirement"

                        id="requirement-input"

                        onKeyPress={(e) => {

                          if (e.key === 'Enter') {

                            setFormData({

                              ...formData,

                              requirements: [...formData.requirements, e.target.value]

                            });

                            e.target.value = '';

                          }

                        }}

                      />

                      <Button

                        onClick={() => {

                          const input = document.getElementById('requirement-input');

                          if (input.value) {

                            setFormData({

                              ...formData,

                              requirements: [...formData.requirements, input.value]

                            });

                            input.value = '';

                          }

                        }}

                      >

                        Add

                      </Button>

                    </HStack>

                    <List spacing={2}>

                      {formData.requirements.map((req, index) => (

                        <ListItem key={index}>

                          <HStack justify="space-between">

                            <Text>{req}</Text>

                            <IconButton

                              icon={<FiTrash2 />}

                              onClick={() => {

                                setFormData({

                                  ...formData,

                                  requirements: formData.requirements.filter((_, i) => i !== index)

                                });

                              }}

                            />

                          </HStack>

                        </ListItem>

                      ))}

                    </List>

                  </VStack>

                </FormControl>



                <FormControl>

                  <FormLabel>Required Documents</FormLabel>

                  <VStack align="stretch">

                    {formData.requiredDocuments.map((doc, index) => (

                      <HStack key={index} spacing={4} p={4} borderWidth="1px" borderRadius="md">

                        <VStack align="stretch" flex={1}>

                          <Input

                            placeholder="Document name"

                            value={doc.name}

                            onChange={(e) => {

                              const newDocs = [...formData.requiredDocuments];

                              newDocs[index].name = e.target.value;

                              setFormData({ ...formData, requiredDocuments: newDocs });

                            }}

                          />

                          <Input

                            placeholder="Description"

                            value={doc.description}

                            onChange={(e) => {

                              const newDocs = [...formData.requiredDocuments];

                              newDocs[index].description = e.target.value;

                              setFormData({ ...formData, requiredDocuments: newDocs });

                            }}

                          />

                          <HStack>

                            <Select

                              value={doc.format.join(',')}

                              onChange={(e) => {

                                const newDocs = [...formData.requiredDocuments];

                                newDocs[index].format = e.target.value.split(',');

                                setFormData({ ...formData, requiredDocuments: newDocs });

                              }}

                            >

                              <option value="PDF,JPG">PDF, JPG</option>

                              <option value="PDF">PDF Only</option>

                              <option value="JPG">JPG Only</option>

                            </Select>

                            <NumberInput

                              value={doc.maxSize}

                              onChange={(value) => {

                                const newDocs = [...formData.requiredDocuments];

                                newDocs[index].maxSize = parseInt(value);

                                setFormData({ ...formData, requiredDocuments: newDocs });

                              }}

                              min={1}

                              max={10}

                            >

                              <NumberInputField placeholder="Max size (MB)" />

                              <NumberInputStepper>

                                <NumberIncrementStepper />

                                <NumberDecrementStepper />

                              </NumberInputStepper>

                            </NumberInput>

                          </HStack>

                        </VStack>

                        <Checkbox

                          isChecked={doc.required}

                          onChange={(e) => {

                            const newDocs = [...formData.requiredDocuments];

                            newDocs[index].required = e.target.checked;

                            setFormData({ ...formData, requiredDocuments: newDocs });

                          }}

                        >

                          Required

                        </Checkbox>

                        <IconButton

                          icon={<FiTrash2 />}

                          onClick={() => {

                            const newDocs = formData.requiredDocuments.filter((_, i) => i !== index);

                            setFormData({ ...formData, requiredDocuments: newDocs });

                          }}

                        />

                      </HStack>

                    ))}

                    <Button

                      leftIcon={<FiPlus />}

                      onClick={() => {

                        setFormData({

                          ...formData,

                          requiredDocuments: [

                            ...formData.requiredDocuments,

                            {

                              name: '',

                              description: '',

                              required: true,

                              format: ['PDF', 'JPG'],

                              maxSize: 5,

                            }

                          ]

                        });

                      }}

                    >

                      Add Document

                    </Button>

                  </VStack>

                </FormControl>



                <FormControl>

                  <FormLabel>Application Stages</FormLabel>

                  <VStack align="stretch">

                    {formData.applicationStages.map((stage, index) => (

                      <HStack key={index} spacing={4}>

                        <Input

                          value={stage.name}

                          onChange={(e) => {

                            const newStages = [...formData.applicationStages];

                            newStages[index].name = e.target.value;

                            setFormData({ ...formData, applicationStages: newStages });

                          }}

                        />

                        <NumberInput

                          value={stage.order}

                          onChange={(value) => {

                            const newStages = [...formData.applicationStages];

                            newStages[index].order = parseInt(value);

                            setFormData({ ...formData, applicationStages: newStages });

                          }}

                          min={1}

                        >

                          <NumberInputField />

                          <NumberInputStepper>

                            <NumberIncrementStepper />

                            <NumberDecrementStepper />

                          </NumberInputStepper>

                        </NumberInput>

                        <Checkbox

                          isChecked={stage.required}

                          onChange={(e) => {

                            const newStages = [...formData.applicationStages];

                            newStages[index].required = e.target.checked;

                            setFormData({ ...formData, applicationStages: newStages });

                          }}

                        >

                          Required

                        </Checkbox>

                        <IconButton

                          icon={<FiTrash2 />}

                          onClick={() => {

                            const newStages = formData.applicationStages.filter((_, i) => i !== index);

                            setFormData({ ...formData, applicationStages: newStages });

                          }}

                        />

                      </HStack>

                    ))}

                    <Button

                      leftIcon={<FiPlus />}

                      onClick={() => {

                        setFormData({

                          ...formData,

                          applicationStages: [

                            ...formData.applicationStages,

                            {

                              name: '',

                              order: formData.applicationStages.length + 1,

                              required: true,

                            }

                          ]

                        });

                      }}

                    >

                      Add Stage

                    </Button>

                  </VStack>

                </FormControl>



                <FormControl>

                  <FormLabel>Eligibility Criteria</FormLabel>

                  <VStack align="stretch">

                    {formData.eligibilityCriteria.map((criteria, index) => (

                      <HStack key={index}>

                        <Input

                          value={criteria}

                          onChange={(e) => {

                            const newCriteria = [...formData.eligibilityCriteria];

                            newCriteria[index] = e.target.value;

                            setFormData({ ...formData, eligibilityCriteria: newCriteria });

                          }}

                        />

                        <IconButton

                          icon={<FiTrash2 />}

                          onClick={() => {

                            const newCriteria = formData.eligibilityCriteria.filter((_, i) => i !== index);

                            setFormData({ ...formData, eligibilityCriteria: newCriteria });

                          }}

                        />

                      </HStack>

                    ))}

                    <Button

                      leftIcon={<FiPlus />}

                      onClick={() => setFormData({

                        ...formData,

                        eligibilityCriteria: [...formData.eligibilityCriteria, '']

                      })}

                    >

                      Add Criteria

                    </Button>

                  </VStack>

                </FormControl>



                <FormControl>

                  <FormLabel>Application Questions</FormLabel>

                  <VStack align="stretch">

                    {formData.questions.map((question, index) => (

                      <Box

                        key={index}

                        p={4}

                        borderWidth="1px"

                        borderRadius="md"

                        borderColor={borderColor}

                      >

                        <VStack align="stretch" spacing={4}>

                          <HStack justify="space-between">

                            <FormControl isRequired>

                              <FormLabel>Question</FormLabel>

                              <Input

                                value={question.text}

                                onChange={(e) => {

                                  const newQuestions = [...formData.questions];

                                  newQuestions[index].text = e.target.value;

                                  setFormData({ ...formData, questions: newQuestions });

                                }}

                                placeholder="Enter your question"

                              />

                            </FormControl>

                            <IconButton

                              icon={<FiTrash2 />}

                              onClick={() => {

                                const newQuestions = formData.questions.filter((_, i) => i !== index);

                                setFormData({ ...formData, questions: newQuestions });

                              }}

                            />

                          </HStack>



                          <FormControl>

                            <FormLabel>Question Type</FormLabel>

                            <Select

                              value={question.type}

                              onChange={(e) => {

                                const newQuestions = [...formData.questions];

                                newQuestions[index].type = e.target.value;

                                setFormData({ ...formData, questions: newQuestions });

                              }}

                            >

                              <option value="text">Text Answer</option>

                              <option value="multiple_choice">Multiple Choice</option>

                              <option value="file_upload">File Upload</option>

                            </Select>

                          </FormControl>



                          {question.type === 'multiple_choice' && (

                            <FormControl>

                              <FormLabel>Options</FormLabel>

                              <VStack align="stretch">

                                {question.options.map((option, optionIndex) => (

                                  <HStack key={optionIndex}>

                                    <Input

                                      value={option}

                                      onChange={(e) => {

                                        const newQuestions = [...formData.questions];

                                        newQuestions[index].options[optionIndex] = e.target.value;

                                        setFormData({ ...formData, questions: newQuestions });

                                      }}

                                      placeholder={`Option ${optionIndex + 1}`}

                                    />

                                    <IconButton

                                      icon={<FiTrash2 />}

                                      onClick={() => {

                                        const newQuestions = [...formData.questions];

                                        newQuestions[index].options = question.options.filter(

                                          (_, i) => i !== optionIndex

                                        );

                                        setFormData({ ...formData, questions: newQuestions });

                                      }}

                                    />

                                  </HStack>

                                ))}

                                <Button

                                  leftIcon={<FiPlus />}

                                  onClick={() => {

                                    const newQuestions = [...formData.questions];

                                    newQuestions[index].options.push('');

                                    setFormData({ ...formData, questions: newQuestions });

                                  }}

                                >

                                  Add Option

                                </Button>

                              </VStack>

                            </FormControl>

                          )}



                          {question.type === 'file_upload' && (

                            <VStack align="stretch">

                              <FormControl>

                                <FormLabel>Accepted Formats</FormLabel>

                                <Select

                                  multiple

                                  value={question.fileSpecs.formats}

                                  onChange={(e) => {

                                    const newQuestions = [...formData.questions];

                                    newQuestions[index].fileSpecs.formats = Array.from(

                                      e.target.selectedOptions,

                                      (option) => option.value

                                    );

                                    setFormData({ ...formData, questions: newQuestions });

                                  }}

                                >

                                  <option value="PDF">PDF</option>

                                  <option value="DOC">DOC</option>

                                  <option value="JPG">JPG</option>

                                  <option value="PNG">PNG</option>

                                </Select>

                              </FormControl>



                              <FormControl>

                                <FormLabel>Max File Size (MB)</FormLabel>

                                <NumberInput

                                  value={question.fileSpecs.maxSize}

                                  onChange={(value) => {

                                    const newQuestions = [...formData.questions];

                                    newQuestions[index].fileSpecs.maxSize = parseInt(value);

                                    setFormData({ ...formData, questions: newQuestions });

                                  }}

                                  min={1}

                                  max={20}

                                >

                                  <NumberInputField />

                                  <NumberInputStepper>

                                    <NumberIncrementStepper />

                                    <NumberDecrementStepper />

                                  </NumberInputStepper>

                                </NumberInput>

                              </FormControl>



                              <FormControl>

                                <FormLabel>File Description</FormLabel>

                                <Textarea

                                  value={question.fileSpecs.description}

                                  onChange={(e) => {

                                    const newQuestions = [...formData.questions];

                                    newQuestions[index].fileSpecs.description = e.target.value;

                                    setFormData({ ...formData, questions: newQuestions });

                                  }}

                                  placeholder="Enter file requirements or description"

                                />

                              </FormControl>

                            </VStack>

                          )}



                          <Checkbox

                            isChecked={question.required}

                            onChange={(e) => {

                              const newQuestions = [...formData.questions];

                              newQuestions[index].required = e.target.checked;

                              setFormData({ ...formData, questions: newQuestions });

                            }}

                          >

                            Required

                          </Checkbox>

                        </VStack>

                      </Box>

                    ))}

                    <Button

                      leftIcon={<FiPlus />}

                      onClick={() => {

                        setFormData({

                          ...formData,

                          questions: [

                            ...formData.questions,

                            {

                              id: formData.questions.length + 1,

                              text: '',

                              type: 'text',

                              required: true,

                              options: [],

                              fileSpecs: {

                                formats: ['PDF', 'DOC'],

                                maxSize: 5,

                                description: ''

                              }

                            }

                          ]

                        });

                      }}

                    >

                      Add Question

                    </Button>

                  </VStack>

                </FormControl>

              </VStack>

            </ModalBody>

            <ModalFooter>

              <Button variant="ghost" mr={3} onClick={onClose}>

                Cancel

              </Button>

              <Button

                colorScheme="blue"

                type="submit"

                isLoading={loading}

                leftIcon={<FiCheck />}

              >

                {selectedBursary ? 'Update' : 'Create'}

              </Button>

            </ModalFooter>

          </form>

        </ModalContent>

      </Modal>

    </Container>

  );

};



export default BursaryManagement; 
