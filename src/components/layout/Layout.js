import { Box, Flex, useColorModeValue } from '@chakra-ui/react';
import { AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Navbar from './Navbar';
import Sidebar from '../shared/Sidebar';
import MobileNav from './MobileNav';
import Breadcrumb from '../shared/Breadcrumb';
import PageTransition from '../shared/PageTransition';

const Layout = ({ children }) => {
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const location = useLocation();
  const { currentUser } = useAuth();

  // Check if we're on auth pages (login/register)
  const isAuthPage = ['/login', '/register'].includes(location.pathname);

  // Don't show sidebar and breadcrumb on auth pages or when user is not logged in
  const showSidebarAndBreadcrumb = !isAuthPage && currentUser;

  return (
    <Box minH="100vh" bg={bgColor}>
      <Navbar />
      <Flex>
        {/* Only show sidebar when logged in and not on auth pages */}
        {showSidebarAndBreadcrumb && (
          <Box display={{ base: 'none', md: 'block' }}>
            <Sidebar />
          </Box>
        )}
        
        <Box
          ml={{ base: 0, md: showSidebarAndBreadcrumb ? '64' : 0 }}
          w="full"
          p={8}
          pb={{ base: showSidebarAndBreadcrumb ? '80px' : '8', md: '8' }}
        >
          {/* Only show breadcrumb when logged in and not on auth pages */}
          {showSidebarAndBreadcrumb && <Breadcrumb />}
          
          <AnimatePresence mode="wait">
            <PageTransition>
              {children}
            </PageTransition>
          </AnimatePresence>
        </Box>
      </Flex>
      
      {/* Only show mobile nav when logged in and not on auth pages */}
      {showSidebarAndBreadcrumb && <MobileNav />}
    </Box>
  );
};

export default Layout; 