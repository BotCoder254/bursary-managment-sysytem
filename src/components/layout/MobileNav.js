import {
  Box,
  HStack,
  IconButton,
  Text,
  useColorModeValue,
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  useDisclosure,
  VStack,
  Button,
} from '@chakra-ui/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { routes } from '../../routes/routeConfig';
import {
  FiMenu,
  FiHome,
  FiSearch,
  FiFileText,
  FiUser,
  FiSettings,
  FiPieChart,
  FiUsers,
  FiDollarSign,
  FiAward,
} from 'react-icons/fi';

const MobileNav = () => {
  const { userRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { isOpen, onOpen, onClose } = useDisclosure();
  
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  const getMobileMenuItems = () => {
    if (userRole === 'admin') {
      return [
        {
          icon: FiHome,
          label: 'Dashboard',
          path: '/admin/dashboard',
        },
        {
          icon: FiUsers,
          label: 'Applicants',
          path: '/admin/applicants',
        },
        {
          icon: FiAward,
          label: 'Bursaries',
          path: '/admin/bursaries',
        },
        {
          icon: FiPieChart,
          label: 'Analytics',
          path: '/admin/analytics',
        },
      ];
    }

    return [
      {
        icon: FiHome,
        label: 'Home',
        path: '/dashboard',
      },
      {
        icon: FiSearch,
        label: 'Discover',
        path: '/discover',
      },
      {
        icon: FiFileText,
        label: 'Applications',
        path: '/applications',
      },
      {
        icon: FiUser,
        label: 'Profile',
        path: '/profile',
      },
    ];
  };

  const mobileMenuItems = getMobileMenuItems();

  return (
    <>
      {/* Bottom Navigation Bar */}
      <Box
        position="fixed"
        bottom={0}
        left={0}
        right={0}
        bg={bgColor}
        borderTop="1px"
        borderColor={borderColor}
        px={4}
        py={2}
        display={{ base: 'block', md: 'none' }}
        zIndex={1000}
      >
        <HStack justify="space-between">
          {mobileMenuItems.map((item) => (
            <VStack
              key={item.path}
              spacing={1}
              flex={1}
              onClick={() => navigate(item.path)}
              cursor="pointer"
              color={location.pathname === item.path ? 'blue.500' : 'gray.500'}
            >
              <IconButton
                icon={<item.icon />}
                variant="ghost"
                aria-label={item.label}
                size="sm"
              />
              <Text fontSize="xs">{item.label}</Text>
            </VStack>
          ))}
          <VStack spacing={1} flex={1} onClick={onOpen} cursor="pointer">
            <IconButton
              icon={<FiMenu />}
              variant="ghost"
              aria-label="Menu"
              size="sm"
            />
            <Text fontSize="xs">More</Text>
          </VStack>
        </HStack>
      </Box>

      {/* Full Menu Drawer */}
      <Drawer isOpen={isOpen} placement="right" onClose={onClose}>
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerHeader>Menu</DrawerHeader>
          <DrawerBody>
            <VStack spacing={4} align="stretch">
              {routes[userRole]?.map((route) => (
                <VStack key={route.path} align="stretch">
                  <Button
                    leftIcon={<route.icon />}
                    variant="ghost"
                    justifyContent="flex-start"
                    onClick={() => {
                      navigate(route.path);
                      onClose();
                    }}
                    isActive={location.pathname === route.path}
                  >
                    {route.name}
                  </Button>
                  {route.children?.map((child) => (
                    <Button
                      key={child.path}
                      leftIcon={<child.icon />}
                      variant="ghost"
                      size="sm"
                      pl={8}
                      justifyContent="flex-start"
                      onClick={() => {
                        navigate(child.path);
                        onClose();
                      }}
                      isActive={location.pathname === child.path}
                    >
                      {child.name}
                    </Button>
                  ))}
                </VStack>
              ))}
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default MobileNav; 