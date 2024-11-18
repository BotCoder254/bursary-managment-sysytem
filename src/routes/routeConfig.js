import {
  FiHome,
  FiSearch,
  FiFileText,
  FiUser,
  FiPieChart,
  FiSettings,
  FiUpload,
  FiUsers,
  FiDollarSign,
  FiAward,
  FiBarChart2,
} from 'react-icons/fi';

export const routes = {
  applicant: [
    {
      path: '/dashboard',
      name: 'Dashboard',
      icon: FiHome,
      showInNav: true,
    },
    {
      path: '/discover',
      name: 'Discover Bursaries',
      icon: FiSearch,
      showInNav: true,
    },
    {
      path: '/applications',
      name: 'My Applications',
      icon: FiFileText,
      showInNav: true,
    },
    {
      path: '/profile',
      name: 'Profile',
      icon: FiUser,
      showInNav: true,
      children: [
        {
          path: '/profile/completion',
          name: 'Profile Completion',
          icon: FiPieChart,
        },
        {
          path: '/profile/documents',
          name: 'Documents',
          icon: FiUpload,
        },
        {
          path: '/profile/manage',
          name: 'Manage Profile',
          icon: FiSettings,
        },
      ],
    },
  ],
  admin: [
    {
      path: '/admin/dashboard',
      name: 'Dashboard',
      icon: FiHome,
      showInNav: true,
    },
    {
      path: '/admin/applicants',
      name: 'Manage Applicants',
      icon: FiUsers,
      showInNav: true,
    },
    {
      path: '/admin/bursaries',
      name: 'Manage Bursaries',
      icon: FiAward,
      showInNav: true,
    },
    {
      path: '/admin/funding',
      name: 'Funding',
      icon: FiDollarSign,
      showInNav: true,
    },
    {
      path: '/admin/analytics',
      name: 'Analytics',
      icon: FiBarChart2,
      showInNav: true,
    },
    {
      path: '/profile',
      name: 'Profile',
      icon: FiUser,
      showInNav: true,
      children: [
        {
          path: '/profile/settings',
          name: 'Settings',
          icon: FiSettings,
        },
      ],
    },
  ],
};

export const getRouteByPath = (path, role = 'applicant') => {
  if (!role || !routes[role]) return null;

  const allRoutes = [...routes[role]];
  for (const route of allRoutes) {
    if (route.path === path) return route;
    if (route.children) {
      const childRoute = route.children.find(child => child.path === path);
      if (childRoute) return childRoute;
    }
  }
  return null;
};

export const getBreadcrumbs = (path, role = 'applicant') => {
  if (!role || !routes[role]) return [];

  const parts = path.split('/').filter(Boolean);
  const breadcrumbs = [];
  let currentPath = '';

  parts.forEach(part => {
    currentPath += `/${part}`;
    const route = getRouteByPath(currentPath, role);
    if (route) {
      breadcrumbs.push({
        path: currentPath,
        name: route.name,
      });
    }
  });

  return breadcrumbs;
}; 