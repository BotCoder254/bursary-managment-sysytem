import {
  Box,
  Flex,
  Button,
  useColorMode,
  useColorModeValue,
  IconButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuGroup,
  MenuDivider,
  Avatar,
  Text,
  HStack,
  Badge,
} from '@chakra-ui/react';
import { useAuth } from '../../contexts/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiSun,
  FiMoon,
  FiUser,
  FiSettings,
  FiLogOut,
  FiHome,
  FiGrid,
  FiFileText,
  FiPieChart,
  FiUpload,
  FiCheckSquare,
} from 'react-icons/fi';

const Navbar = () => {
  const { currentUser, userRole, logout } = useAuth();
  const { colorMode, toggleColorMode } = useColorMode();
  const navigate = useNavigate();
  
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <Box bg={bgColor} px={4} borderBottom="1px" borderColor={borderColor} position="sticky" top={0} zIndex={1000}>
      <Flex h={16} alignItems="center" justifyContent="space-between">
        <Box onClick={() => handleNavigation(currentUser ? (userRole === 'admin' ? '/admin/dashboard' : '/dashboard') : '/')} cursor="pointer">
          <HStack spacing={2}>
            <FiGrid size={24} />
            <Text fontSize="lg" fontWeight="bold">Bursary System</Text>
          </HStack>
        </Box>

        <Flex alignItems="center" gap={4}>
          <IconButton
            icon={colorMode === 'light' ? <FiMoon /> : <FiSun />}
            onClick={toggleColorMode}
            variant="ghost"
            aria-label="Toggle theme"
          />
          
          {currentUser ? (
            <Menu>
              <MenuButton
                as={Button}
                rounded="full"
                variant="link"
                cursor="pointer"
                minW={0}
              >
                <Avatar
                  size="sm"
                  name={currentUser.displayName || currentUser.email}
                  src={currentUser.photoURL}
                />
              </MenuButton>
              <MenuList>
                <MenuGroup title="Profile">
                  <MenuItem icon={<FiUser />} onClick={() => handleNavigation('/profile')}>
                    Overview
                  </MenuItem>
                  <MenuItem icon={<FiCheckSquare />} onClick={() => handleNavigation('/profile/completion')}>
                    Profile Completion
                  </MenuItem>
                  <MenuItem icon={<FiUpload />} onClick={() => handleNavigation('/profile/documents')}>
                    Documents
                  </MenuItem>
                  <MenuItem icon={<FiPieChart />} onClick={() => handleNavigation('/profile/analytics')}>
                    Analytics
                  </MenuItem>
                  <MenuItem icon={<FiSettings />} onClick={() => handleNavigation('/profile/manage')}>
                    Manage Profile
                  </MenuItem>
                </MenuGroup>

                <MenuDivider />

                <MenuGroup title="Navigation">
                  <MenuItem icon={<FiHome />} onClick={() => handleNavigation(userRole === 'admin' ? '/admin/dashboard' : '/dashboard')}>
                    Dashboard
                  </MenuItem>
                  {userRole === 'admin' && (
                    <MenuItem icon={<FiFileText />} onClick={() => handleNavigation('/admin/applications')}>
                      Applications
                    </MenuItem>
                  )}
                  <MenuItem icon={<FiSettings />} onClick={() => handleNavigation('/settings')}>
                    Settings
                  </MenuItem>
                </MenuGroup>

                <MenuDivider />

                <MenuItem icon={<FiLogOut />} onClick={handleLogout}>
                  Logout
                </MenuItem>
              </MenuList>
            </Menu>
          ) : (
            <HStack spacing={4}>
              <Button onClick={() => handleNavigation('/login')} variant="ghost">
                Login
              </Button>
              <Button onClick={() => handleNavigation('/register')} colorScheme="blue">
                Register
              </Button>
            </HStack>
          )}
        </Flex>
      </Flex>
    </Box>
  );
};

export default Navbar; 