import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import AppLayout from './components/AppLayout';
import LoginPage from './pages/LoginPage';
import PatientDashboard from './pages/patient/PatientDashboard';
import PatientAppointments from './pages/patient/PatientAppointments';
import PatientChat from './pages/patient/PatientChat';
import PatientPrescriptions from './pages/patient/PatientPrescriptions';
import PatientMedicalFile from './pages/patient/PatientMedicalFile';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorPatients from './pages/doctor/DoctorPatients';
import DoctorAppointments from './pages/doctor/DoctorAppointments';
import DoctorChat from './pages/doctor/DoctorChat';
import DoctorPrescriptions from './pages/doctor/DoctorPrescriptions';
import { DoctorProvider } from './context/DoctorContext';
import { PatientProvider } from './context/PatientContext';
import AdminDoctorManagement from './pages/admin/AdminDoctorManagement';
import AdminPatientManagement from './pages/admin/AdminPatientManagement';
import PublicPrescriptionView from './pages/PublicPrescriptionView';
import SystemDemo from './components/SystemDemo';
import { useState, useEffect } from 'react';
import './index.css';

function ProtectedRoute({ children, allowedRole }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg-primary)', color:'var(--text-secondary)' }}>Cargando…</div>;
  if (!user) return <Navigate to="/login" replace />;
  
  if (allowedRole && user.role !== allowedRole) {
    if (user.role === 'admin') return <Navigate to="/admin/medicos" replace />;
    return <Navigate to={user.role === 'doctor' ? '/doctor/panel' : '/paciente/panel'} replace />;
  }
  
  return <AppLayout>{children}</AppLayout>;
}

function AppRoutes() {
  const { user } = useAuth();
  
  const getHomeRedirect = () => {
    if (user.role === 'admin') return '/admin/medicos';
    return user.role === 'doctor' ? '/doctor/panel' : '/paciente/panel';
  };

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={user ? <Navigate to={getHomeRedirect()} replace /> : <LoginPage />} />
      <Route path="/receta/:code" element={<PublicPrescriptionView />} />

      {/* Rutas del Administrador */}
      <Route path="/admin/medicos" element={<ProtectedRoute allowedRole="admin"><AdminDoctorManagement /></ProtectedRoute>} />
      <Route path="/admin/pacientes" element={<ProtectedRoute allowedRole="admin"><AdminPatientManagement /></ProtectedRoute>} />

      {/* Rutas del Paciente */}
      <Route path="/paciente/panel" element={<ProtectedRoute allowedRole="patient"><PatientDashboard /></ProtectedRoute>} />
      <Route path="/paciente/ficha" element={<ProtectedRoute allowedRole="patient"><PatientMedicalFile /></ProtectedRoute>} />
      <Route path="/paciente/turnos" element={<ProtectedRoute allowedRole="patient"><PatientAppointments /></ProtectedRoute>} />
      <Route path="/paciente/mensajes" element={<ProtectedRoute allowedRole="patient"><PatientChat /></ProtectedRoute>} />
      <Route path="/paciente/recetas" element={<ProtectedRoute allowedRole="patient"><PatientPrescriptions /></ProtectedRoute>} />

      {/* Rutas del Médico */}
      <Route path="/doctor/panel" element={<ProtectedRoute allowedRole="doctor"><DoctorDashboard /></ProtectedRoute>} />
      <Route path="/doctor/pacientes" element={<ProtectedRoute allowedRole="doctor"><DoctorPatients /></ProtectedRoute>} />
      <Route path="/doctor/turnos" element={<ProtectedRoute allowedRole="doctor"><DoctorAppointments /></ProtectedRoute>} />
      <Route path="/doctor/mensajes" element={<ProtectedRoute allowedRole="doctor"><DoctorChat /></ProtectedRoute>} />
      <Route path="/doctor/recetas" element={<ProtectedRoute allowedRole="doctor"><DoctorPrescriptions /></ProtectedRoute>} />

      {/* Redirección por defecto */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  const [demoRunning, setDemoRunning] = useState(false);

  useEffect(() => {
    const startDemo = () => setDemoRunning(true);
    window.addEventListener('start-demo', startDemo);
    return () => window.removeEventListener('start-demo', startDemo);
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <DoctorProvider>
          <PatientProvider>
            <BrowserRouter>
              <AppRoutes />
              {demoRunning && <SystemDemo onComplete={() => setDemoRunning(false)} />}
            </BrowserRouter>
          </PatientProvider>
        </DoctorProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
