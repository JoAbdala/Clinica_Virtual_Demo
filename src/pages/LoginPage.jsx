import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Eye, EyeOff, Download } from 'lucide-react';
import PatientRegistrationForm from '../components/PatientRegistrationForm';
import DoctorRegistrationForm from '../components/DoctorRegistrationForm';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('patient');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showDoctorRegister, setShowDoctorRegister] = useState(false);

  const DOCTOR_DEMO = { email: 'doctor@clinica.com', password: 'doctor123' };

  const fillDemoDoctor = () => {
    setEmail(DOCTOR_DEMO.email);
    setPassword(DOCTOR_DEMO.password);
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    const result = login(email, password);
    setLoading(false);

    if (result.success) {
      navigate(result.role === 'doctor' ? '/doctor/panel' : '/paciente/panel');
    } else {
      setError(result.error);
    }
  };

  const handleRegisterSuccess = async (email, password, roleType) => {
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    const result = login(email, password);
    setLoading(false);
    
    if (result.success) {
      if (roleType === 'patient') {
        navigate('/paciente/turnos', { state: { autoOpenNewAppointment: true } });
      } else {
        navigate('/doctor/panel');
      }
    } else {
      setError('Registro exitoso, pero hubo un error al iniciar sesión automáticamente.');
    }
  };

  return (
    <div className="login-page">
      <div className="login-bg" />
      <div className="login-card fade-in">
        <div className="login-logo" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
            <div style={{ width: 64, height: 64, flexShrink: 0 }}>
              <img src="/logo.png" alt="Clínica Excelsius" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 12 }} onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }} />
              <Activity size={32} color="var(--accent)" style={{ display: 'none' }} />
            </div>
            <h1 style={{ letterSpacing: '1px', margin: 0, fontSize: 24 }}>Clínica Excelsius</h1>
          </div>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Clinica virtual con turnos, ficha medica y recetas electronicas</p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '15px' }}>
            <button 
              className="btn btn-outline" 
              style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, borderRadius: 20 }}
              onClick={() => window.dispatchEvent(new Event('start-demo'))}
            >
              <Activity size={14} /> Ver Tour Guiado
            </button>
            <a 
              href="/demo_completo_excelsius.webp" 
              download="Demo_Excelsius.webp"
              className="btn btn-outline" 
              style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, borderRadius: 20, textDecoration: 'none' }}
            >
              <Download size={14} /> Descargar Video Demo
            </a>
          </div>
        </div>

        <div className="login-tabs">
          <button
            className={`login-tab ${role === 'patient' ? 'active' : ''}`}
            onClick={() => {
              setRole('patient');
              setEmail('');
              setPassword('');
              setError('');
            }}
          >
            Paciente
          </button>
          <button
            className={`login-tab ${role === 'doctor' ? 'active' : ''}`}
            onClick={() => {
              setRole('doctor');
              setEmail('');
              setPassword('');
              setError('');
            }}
          >
            Medico
          </button>
        </div>

        {error && <div className="error-msg">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nombre y Apellido</label>
            <input
              className="form-control"
              type="text"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={role === 'doctor' ? 'Ej: Dr. Carlos Gomez' : 'Ej: Juan Perez'}
              required
            />
          </div>

          <div className="form-group" style={{ position: 'relative' }}>
            <label>Contrasena</label>
            <input
              className="form-control"
              type={showPw ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Ingresa tu contrasena"
              style={{ paddingRight: 44 }}
              required
            />
            <button
              type="button"
              onClick={() => setShowPw((prev) => !prev)}
              style={{
                position: 'absolute',
                right: 12,
                bottom: 11,
                background: 'none',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <button
            className="btn btn-primary"
            type="submit"
            style={{ width: '100%', justifyContent: 'center', marginTop: 8, height: 44 }}
            disabled={loading}
          >
            {loading ? 'Iniciando sesion...' : 'Iniciar sesion'}
          </button>
        </form>

        {role === 'patient' ? (
          <div style={{ marginTop: 24, textAlign: 'center', borderTop: '1px solid var(--border)', paddingTop: 20 }}>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 12 }}>
              Aun no estas registrado como paciente?
            </p>
            <button
              className="btn btn-outline"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => setShowRegister(true)}
            >
              Registrar Paciente
            </button>
          </div>
        ) : (
          <div style={{ marginTop: 24, textAlign: 'center', borderTop: '1px solid var(--border)', paddingTop: 20 }}>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 12 }}>
              ¿Eres un nuevo profesional en la clínica?
            </p>
            <button
              className="btn btn-outline"
              style={{ width: '100%', justifyContent: 'center', marginBottom: 16 }}
              onClick={() => setShowDoctorRegister(true)}
            >
              Registrar Nuevo Médico
            </button>
            <p className="login-hint" style={{ cursor: 'pointer' }} onClick={fillDemoDoctor}>
              Clic para cargar credenciales demo de medico <span>({DOCTOR_DEMO.email})</span>
            </p>
          </div>
        )}
      </div>

      {showRegister && <PatientRegistrationForm onClose={() => setShowRegister(false)} onSuccess={(e, p) => handleRegisterSuccess(e, p, 'patient')} />}
      {showDoctorRegister && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: 600 }}>
            <DoctorRegistrationForm onClose={() => setShowDoctorRegister(false)} onSuccess={(e, p) => handleRegisterSuccess(e, p, 'doctor')} />
          </div>
        </div>
      )}
    </div>
  );
}
