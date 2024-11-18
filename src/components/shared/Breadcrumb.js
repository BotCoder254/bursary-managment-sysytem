import {
  Breadcrumb as ChakraBreadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  Icon,
  useColorModeValue,
} from '@chakra-ui/react';
import { Link, useLocation } from 'react-router-dom';
import { FiChevronRight, FiHome } from 'react-icons/fi';
import { getBreadcrumbs } from '../../routes/routeConfig';
import { useAuth } from '../../contexts/AuthContext';

const Breadcrumb = () => {
  const location = useLocation();
  const { userRole, currentUser } = useAuth();
  const color = useColorModeValue('gray.600', 'gray.400');
  const activeColor = useColorModeValue('blue.500', 'blue.300');

  if (!currentUser || !userRole) {
    return null;
  }

  const breadcrumbs = getBreadcrumbs(location.pathname, userRole);

  return (
    <ChakraBreadcrumb
      spacing="8px"
      separator={<Icon as={FiChevronRight} color={color} />}
      mb={4}
    >
      <BreadcrumbItem>
        <BreadcrumbLink
          as={Link}
          to={userRole === 'admin' ? '/admin/dashboard' : '/dashboard'}
          color={color}
        >
          <Icon as={FiHome} mr={2} />
          Home
        </BreadcrumbLink>
      </BreadcrumbItem>
      {breadcrumbs.map((breadcrumb, index) => (
        <BreadcrumbItem key={breadcrumb.path} isCurrentPage={index === breadcrumbs.length - 1}>
          <BreadcrumbLink
            as={Link}
            to={breadcrumb.path}
            color={index === breadcrumbs.length - 1 ? activeColor : color}
          >
            {breadcrumb.name}
          </BreadcrumbLink>
        </BreadcrumbItem>
      ))}
    </ChakraBreadcrumb>
  );
};

export default Breadcrumb; 