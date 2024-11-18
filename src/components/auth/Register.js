import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth, db, googleProvider } from '../../firebase/config';
import { createUserWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { setDoc, doc } from 'firebase/firestore';
import { FcGoogle } from 'react-icons/fc';
import { FiMail, FiLock, FiUser } from 'react-icons/fi';
import {
  Box,
  Container,
  VStack,
  Heading,
  Text,
  Button,
  FormControl,
  FormLabel,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  useToast,
  Divider,
  Card,
  CardBody,
  Image,
  useColorModeValue,
  Stack,
} from '@chakra-ui/react';

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    role: 'applicant',
    studentId: '',
    institution: '',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const createUserProfile = async (userId, userData) => {
    await setDoc(doc(db, 'users', userId), {
      ...userData,
      createdAt: new Date().toISOString(),
      status: 'active',
      applications: [],
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { user } = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );
      
      await createUserProfile(user.uid, {
        email: formData.email,
        fullName: formData.fullName,
        role: formData.role,
        studentId: formData.studentId,
        institution: formData.institution,
      });

      toast({
        title: 'Account created successfully',
        status: 'success',
        duration: 3000,
      });
      
      navigate('/dashboard');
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

  const handleGoogleRegister = async () => {
    try {
      const { user } = await signInWithPopup(auth, googleProvider);
      await createUserProfile(user.uid, {
        email: user.email,
        fullName: user.displayName,
        role: 'applicant',
        studentId: '',
        institution: '',
      });
      navigate('/dashboard');
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
  };

  return (
    <Container maxW="container.xl" py={10}>
      <Card
        direction={{ base: 'column', md: 'row' }}
        overflow='hidden'
        variant='outline'
        bg={bgColor}
        borderColor={borderColor}
      >
        <Image
          objectFit='cover'
          maxW={{ base: '100%', md: '50%' }}
          src="/images/register-banner.jpg"
          alt="Register banner"
          fallbackSrc="https://via.placeholder.com/500x600?text=Join+Us"
        />

        <CardBody>
          <Container maxW="md" py={8}>
            <VStack spacing={8} align="stretch">
              <Box textAlign="center">
                <Heading size="xl" mb={2}>Create Account</Heading>
                <Text color="gray.600">
                  Join us to start your bursary journey
                </Text>
              </Box>

              <form onSubmit={handleRegister}>
                <Stack spacing={4}>
                  <FormControl isRequired>
                    <FormLabel>Full Name</FormLabel>
                    <InputGroup>
                      <InputLeftElement children={<FiUser color="gray.500" />} />
                      <Input
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                      />
                    </InputGroup>
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>Email</FormLabel>
                    <InputGroup>
                      <InputLeftElement children={<FiMail color="gray.500" />} />
                      <Input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                      />
                    </InputGroup>
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>Password</FormLabel>
                    <InputGroup>
                      <InputLeftElement children={<FiLock color="gray.500" />} />
                      <Input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Create a password"
                      />
                    </InputGroup>
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>Student ID</FormLabel>
                    <Input
                      name="studentId"
                      value={formData.studentId}
                      onChange={handleChange}
                      placeholder="Enter your student ID"
                    />
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>Institution</FormLabel>
                    <Input
                      name="institution"
                      value={formData.institution}
                      onChange={handleChange}
                      placeholder="Enter your institution"
                    />
                  </FormControl>

                  <Button
                    type="submit"
                    colorScheme="blue"
                    size="lg"
                    width="full"
                    isLoading={loading}
                  >
                    Create Account
                  </Button>
                </Stack>
              </form>

              <VStack spacing={4}>
                <Divider />
                
                <Button
                  width="full"
                  variant="outline"
                  leftIcon={<FcGoogle />}
                  onClick={handleGoogleRegister}
                  size="lg"
                >
                  Register with Google
                </Button>

                <Text textAlign="center">
                  Already have an account?{' '}
                  <Link to="/login" style={{ color: 'blue.500', fontWeight: 'medium' }}>
                    Sign in here
                  </Link>
                </Text>
              </VStack>
            </VStack>
          </Container>
        </CardBody>
      </Card>
    </Container>
  );
};

export default Register; 