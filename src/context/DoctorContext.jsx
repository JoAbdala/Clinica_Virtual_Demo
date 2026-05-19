import { createContext, useContext, useEffect, useState } from 'react';
import { mockDoctors } from '../data/mockData';
import { readStoredJson, writeStoredJson } from '../utils/storage';

const DoctorContext = createContext();

export function DoctorProvider({ children }) {
  // Combinamos los médicos iniciales con los registrados dinámicamente
  const [doctors, setDoctors] = useState(() => {
    const stored = readStoredJson('medixline_doctors', []);
    return [...mockDoctors, ...stored];
  });

  useEffect(() => {
    // Solo guardamos los dinámicos (los que no están en mockDoctors por ID)
    const dynamicOnes = doctors.filter(d => !mockDoctors.some(m => m.id === d.id));
    writeStoredJson('medixline_doctors', dynamicOnes);
  }, [doctors]);

  const addDoctor = (doctorData) => {
    const email = doctorData.email.trim().toLowerCase();
    
    const alreadyExists = doctors.some(d => d.email.toLowerCase() === email);
    if (alreadyExists) {
      throw new Error('Ya existe un médico registrado con este correo electrónico.');
    }

    const newDoctor = {
      ...doctorData,
      id: Date.now(),
      rating: 5.0,
      experience: 'Recién ingresado',
      available: true,
      createdAt: new Date().toISOString(),
      initials: doctorData.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
      color: '#' + Math.floor(Math.random()*16777215).toString(16) // Color aleatorio para avatar
    };

    setDoctors(prev => [...prev, newDoctor]);
    return newDoctor;
  };

  const deleteDoctor = (id) => {
    // No permitimos borrar los mockDoctors para no romper la demo base
    if (mockDoctors.some(m => m.id === id)) {
      throw new Error('No se pueden eliminar los médicos base del sistema.');
    }
    setDoctors(prev => prev.filter(d => d.id !== id));
  };

  return (
    <DoctorContext.Provider value={{ doctors, addDoctor, deleteDoctor }}>
      {children}
    </DoctorContext.Provider>
  );
}

export function useDoctors() {
  const context = useContext(DoctorContext);
  if (!context) {
    throw new Error('useDoctors must be used within a DoctorProvider');
  }
  return context;
}
