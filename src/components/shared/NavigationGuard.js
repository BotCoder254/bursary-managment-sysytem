import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '@chakra-ui/react';
import { getRouteByPath } from '../../routes/routeConfig';

const NavigationGuard = ({ children }) => {
  const { currentUser, userRole, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    if (!loading) {
      const route = getRouteByPath(location.pathname, userRole);
      
      // Handle unauthorized access
      if (route && !currentUser) {
        toast({
          title: 'Access Denied',
          description: 'Please log in to access this page',
          status: 'error',
          duration: 3000,
        });
        navigate('/login', { state: { from: location } });
      }

      // Handle admin routes
      if (location.pathname.startsWith('/admin') && userRole !== 'admin') {
        toast({
          title: 'Access Denied',
          description: 'You do not have permission to access this page',
          status: 'error',
          duration: 3000,
        });
        navigate('/dashboard');
      }
    }
  }, [location, currentUser, userRole, loading]);

  return children;
};

export default NavigationGuard; 