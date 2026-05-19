import { useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usePatients } from '../../context/PatientContext';
import PatientMedicalFilePanel from '../../components/PatientMedicalFilePanel';

export default function PatientMedicalFile() {
  const { user } = useAuth();
  const { patients, appointments, medicalRecords, prescriptions } = usePatients();

  const patient = patients.find((candidate) => candidate.id === user?.id);
  const patientAppointments = useMemo(
    () => appointments.filter((appointment) => appointment.patientId === user?.id),
    [appointments, user?.id],
  );
  const patientRecords = useMemo(
    () => medicalRecords.filter((record) => record.patientId === user?.id),
    [medicalRecords, user?.id],
  );
  const patientPrescriptions = useMemo(
    () => prescriptions.filter((prescription) => prescription.patientId === user?.id),
    [prescriptions, user?.id],
  );

  return (
    <div>
      <div className="page-header">
        <h1>Mi ficha medica</h1>
        <p>Consulta tus antecedentes, evoluciones clinicas y recetas emitidas</p>
      </div>

      {patient ? (
        <PatientMedicalFilePanel
          patient={patient}
          appointments={patientAppointments}
          medicalRecords={patientRecords}
          prescriptions={patientPrescriptions}
          actionLabel="Archivo clinico"
          compactPrescriptions={false}
        />
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
          Tu ficha medica aparecera aqui una vez que completes tu registro de paciente.
        </div>
      )}
    </div>
  );
}
