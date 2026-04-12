import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { CustomerDashboard } from './pages/customer/Dashboard';
import { Services } from './pages/customer/Services';
import { CallSetup } from './pages/customer/CallSetup';
import { VoiceCallSetup } from './pages/customer/VoiceCallSetup';
import { AgencyDashboard } from './pages/agency/AgencyDashboard';
import { AgencySetup } from './pages/agency/AgencySetup';

const DashboardRouter: React.FC = () => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }
  
  // For agency users, check if they have completed agency setup
  if (user.role === 'agency') {
    return <AgencyDashboard />;
  }
  
  return <CustomerDashboard />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth/login" element={<Login />} />
            <Route path="/auth/register" element={<Register />} />
            
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <DashboardRouter />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/services" 
              element={
                <ProtectedRoute requiredRole="customer">
                  <Services />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/call-setup/:agencyId" 
              element={
                <ProtectedRoute requiredRole="customer">
                  <CallSetup />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/voice-call/:agencyId" 
              element={
                <ProtectedRoute requiredRole="customer">
                  <VoiceCallSetup />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/agency/setup" 
              element={
                <ProtectedRoute requiredRole="agency">
                  <AgencySetup />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}

export default App;