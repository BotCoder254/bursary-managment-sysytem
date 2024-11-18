import { ChakraProvider } from '@chakra-ui/react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { UserProfileProvider } from './contexts/UserProfileContext';
import theme from './theme';
import AppRoutes from './routes/index';
import Layout from './components/layout/Layout';
import ErrorBoundary from './components/shared/ErrorBoundary';

function App() {
  return (
    <ChakraProvider theme={theme}>
      <ErrorBoundary>
        <Router>
          <AuthProvider>
            <UserProfileProvider>
              <Layout>
                <AppRoutes />
              </Layout>
            </UserProfileProvider>
          </AuthProvider>
        </Router>
      </ErrorBoundary>
    </ChakraProvider>
  );
}

export default App;
