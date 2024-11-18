import {
  Box,
  VStack,
  Icon,
  Text,
  Flex,
  Collapse,
  useColorModeValue,
  useDisclosure,
} from '@chakra-ui/react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { routes } from '../../routes/routeConfig';
import { motion } from 'framer-motion';

const MotionBox = motion(Box);

const SidebarItem = ({ icon, children, to, isActive, hasSubItems, subItems }) => {
  const { isOpen, onToggle } = useDisclosure();
  const bgColor = useColorModeValue('gray.100', 'gray.700');
  const hoverBg = useColorModeValue('gray.200', 'gray.600');
  const activeColor = useColorModeValue('blue.500', 'blue.300');

  return (
    <VStack align="stretch" spacing={1}>
      <MotionBox
        as={Link}
        to={to}
        p={3}
        borderRadius="md"
        bg={isActive ? bgColor : 'transparent'}
        color={isActive ? activeColor : undefined}
        _hover={{ bg: hoverBg }}
        onClick={hasSubItems ? onToggle : undefined}
        whileHover={{ x: 5 }}
        transition={{ duration: 0.2 }}
      >
        <Flex align="center">
          <Icon as={icon} boxSize={5} mr={3} />
          <Text fontSize="sm" fontWeight="medium">
            {children}
          </Text>
        </Flex>
      </MotionBox>

      {hasSubItems && (
        <Collapse in={isOpen}>
          <VStack align="stretch" pl={6} mt={1} spacing={1}>
            {subItems.map((item) => (
              <MotionBox
                key={item.path}
                as={Link}
                to={item.path}
                p={2}
                borderRadius="md"
                _hover={{ bg: hoverBg }}
                whileHover={{ x: 5 }}
                transition={{ duration: 0.2 }}
              >
                <Flex align="center">
                  <Icon as={item.icon} boxSize={4} mr={2} />
                  <Text fontSize="sm">{item.name}</Text>
                </Flex>
              </MotionBox>
            ))}
          </VStack>
        </Collapse>
      )}
    </VStack>
  );
};

const Sidebar = () => {
  const { userRole } = useAuth();
  const location = useLocation();
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  const userRoutes = routes[userRole] || [];

  return (
    <Box
      as="nav"
      pos="fixed"
      left={0}
      w="64"
      h="full"
      bg={bgColor}
      borderRight="1px"
      borderColor={borderColor}
      py={8}
      px={4}
      overflowY="auto"
    >
      <VStack spacing={4} align="stretch">
        {userRoutes.map((route) => (
          <SidebarItem
            key={route.path}
            icon={route.icon}
            to={route.path}
            isActive={location.pathname === route.path}
            hasSubItems={route.children?.length > 0}
            subItems={route.children}
          >
            {route.name}
          </SidebarItem>
        ))}
      </VStack>
    </Box>
  );
};

export default Sidebar; 