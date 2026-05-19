import { createContext, useContext, useState } from 'react';
import { mockUsers } from '../data/mockData';
import { readStoredJson, writeStoredJson } from '../utils/storage';

const AuthContext = createContext(null);

function normalizeEmail(email = '') {
  return email.trim().toLowerCase();
}

function sanitizeUser(user) {
  const safeUser = { ...user };
  delete safeUser.password;
  return safeUser;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = sessionStorage.getItem('medixline_user');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    localStorage.removeItem('medixline_user'); // Limpiar sesión antigua si existía
    return null;
  });
  const [loading] = useState(false);

  const login = (identifier, password) => {
    const normalizedIdentifier = normalizeEmail(identifier);

    // 1. Verificar si es el administrador del sistema
    if (normalizedIdentifier === 'admin@excelsius.com' && password === 'admin123') {
      const adminUser = { id: 0, name: 'Administrador del Sistema', email: 'admin@excelsius.com', role: 'admin' };
      setUser(adminUser);
      sessionStorage.setItem('medixline_user', JSON.stringify(adminUser));
      return { success: true, role: 'admin' };
    }

    // 2. Buscar en médicos (Mocks + Dinámicos)
    const dynamicDoctors = readStoredJson('medixline_doctors', []);
    const allDoctors = [...mockUsers, ...dynamicDoctors.map(d => ({ ...d, role: 'doctor' }))];
    
    const foundDoctor = allDoctors.find(
      (candidate) =>
        (normalizeEmail(candidate.email) === normalizedIdentifier || 
         candidate.name.toLowerCase() === normalizedIdentifier) &&
        candidate.password === password,
    );

    if (foundDoctor) {
      const safeUser = sanitizeUser(foundDoctor);
      setUser(safeUser);
      sessionStorage.setItem('medixline_user', JSON.stringify(safeUser));
      return { success: true, role: 'doctor' };
    }

    // 3. Buscar en pacientes
    const dynamicPatients = readStoredJson('medixline_patients', []);
    const foundPatient = dynamicPatients.find(
      (candidate) =>
        (normalizeEmail(candidate.email) === normalizedIdentifier || 
         candidate.name.toLowerCase() === normalizedIdentifier) &&
        candidate.password === password,
    );

    if (foundPatient) {
      const safeUser = sanitizeUser(foundPatient);
      setUser(safeUser);
      sessionStorage.setItem('medixline_user', JSON.stringify(safeUser));
      return { success: true, role: 'patient' };
    }

    return { success: false, error: 'Credenciales incorrectas.' };
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('medixline_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
