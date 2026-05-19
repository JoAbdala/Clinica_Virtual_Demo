import { createContext, useContext, useEffect, useState } from 'react';
import { mockUsers } from '../data/mockData';
import { buildPrescriptionRecord } from '../utils/prescriptions';
import { getLocalISODate, readStoredJson, writeStoredJson } from '../utils/storage';

const PatientContext = createContext();

function normalizeEmail(email = '') {
  return email.trim().toLowerCase();
}

function normalizeDni(dni = '') {
  return String(dni).trim();
}

function normalizeTime(time = '') {
  return time.replace(/\s*hs\.?$/i, '').trim();
}

function buildConversationKey(doctorId, patientId) {
  return `${doctorId}-${patientId}`;
}

export function PatientProvider({ children }) {
  const [patients, setPatients] = useState(() => readStoredJson('medixline_patients', []));
  const [appointments, setAppointments] = useState(() => readStoredJson('medixline_appointments', []));
  const [medicalRecords, setMedicalRecords] = useState(() => readStoredJson('medixline_history', []));
  const [prescriptions, setPrescriptions] = useState(() => readStoredJson('medixline_prescriptions', []));
  const [chats, setChats] = useState(() => readStoredJson('medixline_chats', {}));

  useEffect(() => {
    writeStoredJson('medixline_patients', patients);
  }, [patients]);

  useEffect(() => {
    writeStoredJson('medixline_appointments', appointments);
  }, [appointments]);

  useEffect(() => {
    writeStoredJson('medixline_history', medicalRecords);
  }, [medicalRecords]);

  useEffect(() => {
    writeStoredJson('medixline_prescriptions', prescriptions);
  }, [prescriptions]);

  useEffect(() => {
    writeStoredJson('medixline_chats', chats);
  }, [chats]);

  const addPatient = (patient) => {
    const email = normalizeEmail(patient.email);
    const dni = normalizeDni(patient.dni);

    const alreadyExists = patients.some(
      (existingPatient) =>
        normalizeEmail(existingPatient.email) === email ||
        normalizeDni(existingPatient.dni) === dni,
    );
    const conflictsWithSystemUser = mockUsers.some(
      (existingUser) => normalizeEmail(existingUser.email) === email,
    );

    if (alreadyExists || conflictsWithSystemUser) {
      throw new Error('Ya existe un paciente registrado con ese correo o DNI.');
    }

    const newPatient = {
      ...patient,
      id: Date.now(),
      age: Number(patient.age),
      lastVisit: 'Sin visitas',
      status: 'estable',
      createdAt: new Date().toISOString(),
    };

    setPatients((prev) => [newPatient, ...prev]);
    return newPatient;
  };

  const addAppointment = (appointment) => {
    const normalizedAppointment = {
      ...appointment,
      patientId: Number(appointment.patientId),
      doctorId: Number(appointment.doctorId),
      time: normalizeTime(appointment.time),
      status: appointment.status ?? 'confirmado',
    };

    const hasConflict = appointments.some(
      (existingAppointment) =>
        existingAppointment.doctorId === normalizedAppointment.doctorId &&
        existingAppointment.date === normalizedAppointment.date &&
        normalizeTime(existingAppointment.time) === normalizedAppointment.time &&
        !['cancelado', 'completado'].includes(existingAppointment.status),
    );

    if (hasConflict) {
      throw new Error('Ese horario ya fue reservado para el profesional seleccionado.');
    }

    const newAppointment = {
      ...normalizedAppointment,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };

    setAppointments((prev) => [newAppointment, ...prev]);
    return newAppointment;
  };

  const addMedicalRecord = (record) => {
    const patientId = Number(record.patientId);
    const patient = patients.find((candidate) => candidate.id === patientId);
    const newRecord = {
      ...record,
      id: Date.now(),
      date: getLocalISODate(),
      createdAt: new Date().toISOString(),
      patientId,
      patientName: patient?.name ?? record.patientName ?? 'Paciente',
    };

    setMedicalRecords((prev) => [newRecord, ...prev]);
    setPatients((prev) =>
      prev.map((existingPatient) =>
        existingPatient.id === patientId
          ? { ...existingPatient, lastVisit: newRecord.date }
          : existingPatient,
      ),
    );

    return newRecord;
  };

  const addPrescription = (prescriptionDraft) => {
    const patientId = Number(prescriptionDraft.patientId);
    const patient = patients.find((candidate) => candidate.id === patientId);

    if (!patient) {
      throw new Error('No se encontro el paciente para emitir la receta.');
    }

    const professional = {
      id: Number(prescriptionDraft.doctorId),
      name: prescriptionDraft.doctorName,
      specialty: prescriptionDraft.doctorSpecialty,
      license: prescriptionDraft.doctorLicense,
      phone: prescriptionDraft.doctorPhone,
      email: prescriptionDraft.doctorEmail,
    };

    const newPrescription = buildPrescriptionRecord({
      draft: prescriptionDraft,
      patient,
      doctor: professional,
      clinicName: 'Excelsius Salud',
    });

    setPrescriptions((prev) => [newPrescription, ...prev]);
    return newPrescription;
  };

  const sendChatMessage = ({ doctorId, patientId, senderId, senderName, message }) => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      return null;
    }

    const conversationKey = buildConversationKey(Number(doctorId), Number(patientId));
    const newMessage = {
      id: Date.now(),
      senderId: Number(senderId),
      senderName,
      message: trimmedMessage,
      timestamp: new Date().toISOString(),
      read: true,
    };

    setChats((prev) => ({
      ...prev,
      [conversationKey]: [...(prev[conversationKey] ?? []), newMessage],
    }));

    return newMessage;
  };

  return (
    <PatientContext.Provider
      value={{
        patients,
        appointments,
        medicalRecords,
        prescriptions,
        chats,
        addPatient,
        addAppointment,
        addMedicalRecord,
        addPrescription,
        sendChatMessage,
        buildConversationKey,
      }}
    >
      {children}
    </PatientContext.Provider>
  );
}

export function usePatients() {
  const context = useContext(PatientContext);
  if (!context) {
    throw new Error('usePatients must be used within a PatientProvider');
  }
  return context;
}
