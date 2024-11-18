import { Routes, Route, Navigate } from 'react-router-dom';

import { useAuth } from '../contexts/AuthContext';

import ProtectedRoute from '../components/auth/ProtectedRoute';



// Auth Components

import Login from '../components/auth/Login';

import Register from '../components/auth/Register';



// Applicant Components

import Dashboard from '../components/applicant/Dashboard';

import BursaryDiscovery from '../components/applicant/BursaryDiscovery';

import BursaryDetails from '../components/applicant/BursaryDetails';

import ApplicationHistory from '../components/applicant/ApplicationHistory';

import ProfileManagement from '../components/applicant/ProfileManagement';

import ApplicationDetails from '../components/applicant/ApplicationDetails';



// Admin Components

import AdminDashboard from '../components/admin/AdminDashboard';

import BursaryManagement from '../components/admin/BursaryManagement';

import ApplicantManagement from '../components/admin/ApplicantManagement';

import ApplicationReview from '../components/admin/ApplicationReview';

import FundingManagement from '../components/admin/FundingManagement';

import Analytics from '../components/admin/Analytics';



const AppRoutes = () => {

  const { isAdmin } = useAuth();



  return (

    <Routes>

      {/* Public Routes */}

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />



      {/* Protected Applicant Routes */}

      <Route path="/" element={

        <ProtectedRoute>

          {isAdmin ? <Navigate to="/admin/dashboard" /> : <Navigate to="/dashboard" />}

        </ProtectedRoute>

      } />



      <Route path="/dashboard" element={

        <ProtectedRoute>

          <Dashboard />

        </ProtectedRoute>

      } />



      <Route path="/discover" element={

        <ProtectedRoute>

          <BursaryDiscovery />

        </ProtectedRoute>

      } />



      <Route path="/bursaries/:id" element={

        <ProtectedRoute>

          <BursaryDetails />

        </ProtectedRoute>

      } />



      <Route path="/applications" element={

        <ProtectedRoute>

          <ApplicationHistory />

        </ProtectedRoute>

      } />



      <Route path="/applications/:id" element={

        <ProtectedRoute>

          <ApplicationDetails />

        </ProtectedRoute>

      } />



      <Route path="/profile/*" element={

        <ProtectedRoute>

          <ProfileManagement />

        </ProtectedRoute>

      } />



      {/* Protected Admin Routes */}

      <Route path="/admin/dashboard" element={

        <ProtectedRoute requireAdmin>

          <AdminDashboard />

        </ProtectedRoute>

      } />



      <Route path="/admin/bursaries" element={

        <ProtectedRoute requireAdmin>

          <BursaryManagement />

        </ProtectedRoute>

      } />



      <Route path="/admin/applicants" element={

        <ProtectedRoute requireAdmin>

          <ApplicantManagement />

        </ProtectedRoute>

      } />



      <Route path="/admin/applications" element={

        <ProtectedRoute requireAdmin>

          <ApplicationReview />

        </ProtectedRoute>

      } />



      <Route path="/admin/funding" element={

        <ProtectedRoute requireAdmin>

          <FundingManagement />

        </ProtectedRoute>

      } />



      <Route path="/admin/analytics" element={

        <ProtectedRoute requireAdmin>

          <Analytics />

        </ProtectedRoute>

      } />



      {/* Catch all route */}

      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>

  );

};



export default AppRoutes; 
