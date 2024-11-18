import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth, googleProvider, db } from '../../firebase/config';
import { signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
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
  useToast,
  Divider,
  Card,
  CardBody,
  Image,
  useColorModeValue,
} from '@chakra-ui/react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  const handleRedirect = async (user) => {
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    const role = userDoc.data()?.role || 'applicant';
    
    if (role === 'admin') {
      navigate('/admin/dashboard');
    } else {
      navigate('/dashboard');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      await handleRedirect(user);
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    try {
      const { user } = await signInWithPopup(auth, googleProvider);
      await handleRedirect(user);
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
          src="/images/login-banner.jpg"
          alt="Login banner"
          fallbackSrc="https://via.placeholder.com/500x600?text=Welcome"
        />

        <CardBody>
          <Container maxW="md" py={8}>
            <VStack spacing={8} align="stretch">
              <Box textAlign="center">
                <Heading size="xl" mb={2}>Welcome Back</Heading>
                <Text color="gray.600">
                  Sign in to access your bursary applications
                </Text>
              </Box>

              <form onSubmit={handleLogin}>
                <VStack spacing={4}>
                  <FormControl isRequired>
                    <FormLabel>Email</FormLabel>
                    <InputGroup>
                      <InputLeftElement children={<FiMail color="gray.500" />} />
                      <Input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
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
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                      />
                    </InputGroup>
                  </FormControl>

                  <Button
                    type="submit"
                    colorScheme="blue"
                    size="lg"
                    width="full"
                    isLoading={loading}
                  >
                    Sign In
                  </Button>
                </VStack>
              </form>

              <VStack spacing={4}>
                <Divider />
                
                <Button
                  width="full"
                  variant="outline"
                  leftIcon={<FcGoogle />}
                  onClick={handleGoogleLogin}
                  size="lg"
                >
                  Continue with Google
                </Button>

                <Text textAlign="center">
                  Don't have an account?{' '}
                  <Link to="/register" style={{ color: 'blue.500', fontWeight: 'medium' }}>
                    Register here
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

export default Login; 