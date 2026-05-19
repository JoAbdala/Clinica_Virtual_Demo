import { Calendar, ClipboardList, FileText, Pill, ShieldPlus } from 'lucide-react';
import ElectronicPrescriptionCard from './ElectronicPrescriptionCard';

function sortByNewest(left, right) {
  return `${right.date || right.issuedAt}`.localeCompare(`${left.date || left.issuedAt}`);
}

export default function PatientMedicalFilePanel({
  patient,
  appointments = [],
  medicalRecords = [],
  prescriptions = [],
  onAddMedicalRecord,
  onAddPrescription,
  actionLabel = 'Acciones medicas',
  compactPrescriptions = true,
}) {
  const sortedRecords = medicalRecords.slice().sort(sortByNewest);
  const sortedPrescriptions = prescriptions.slice().sort(sortByNewest);
  const sortedAppointments = appointments.slice().sort(sortByNewest);

  return (
    <div className="medical-file-panel">
      <div className="medical-file-hero">
        <div>
          <div className="eyebrow">Ficha medica compartida</div>
          <h3>{patient.name}</h3>
          <p>DNI {patient.dni} · {patient.age} anos · {patient.insurance}</p>
        </div>

        {(onAddMedicalRecord || onAddPrescription) && (
          <div className="medical-file-actions">
            <span>{actionLabel}</span>
            <div>
              {onAddMedicalRecord && (
                <button className="btn btn-outline btn-sm" onClick={onAddMedicalRecord}>
                  <ClipboardList size={14} /> Nueva evolucion
                </button>
              )}
              {onAddPrescription && (
                <button className="btn btn-primary btn-sm" onClick={onAddPrescription}>
                  <Pill size={14} /> Emitir receta
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="medical-file-summary">
        <div className="summary-box">
          <span>Telefono</span>
          <strong>{patient.phone}</strong>
        </div>
        <div className="summary-box">
          <span>Direccion</span>
          <strong>{patient.address}</strong>
        </div>
        <div className="summary-box">
          <span>Ultima visita</span>
          <strong>{patient.lastVisit || 'Sin visitas'}</strong>
        </div>
        <div className="summary-box">
          <span>Estado</span>
          <strong>{patient.status}</strong>
        </div>
      </div>

      <div className="medical-file-grid">
        <section className="medical-file-card">
          <div className="card-heading">
            <ShieldPlus size={16} />
            <span>Antecedentes</span>
          </div>
          <p>{patient.history || 'Sin antecedentes cargados.'}</p>
          <div className="tag-list">
            {(patient.conditions || []).map((condition) => (
              <span key={condition} className="tag-pill">{condition}</span>
            ))}
          </div>
        </section>

        <section className="medical-file-card">
          <div className="card-heading">
            <Calendar size={16} />
            <span>Turnos asociados</span>
          </div>
          {sortedAppointments.length === 0 ? (
            <p>No hay turnos registrados.</p>
          ) : (
            <ul className="medical-mini-list">
              {sortedAppointments.slice(0, 5).map((appointment) => (
                <li key={appointment.id}>
                  <strong>{appointment.date}</strong>
                  <span>{appointment.time} hs · {appointment.doctorName}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="medical-file-card full">
          <div className="card-heading">
            <FileText size={16} />
            <span>Evolucion clinica</span>
          </div>
          {sortedRecords.length === 0 ? (
            <p>Todavia no hay evoluciones medicas cargadas.</p>
          ) : (
            <div className="medical-timeline">
              {sortedRecords.map((record) => (
                <article key={record.id} className="timeline-entry">
                  <div className="timeline-date">{record.date}</div>
                  <div className="timeline-content">
                    <div style={{ whiteSpace: 'pre-wrap', fontWeight: 700, marginBottom: 4 }}>
                      {record.presentation || record.diagnosis}
                    </div>
                    <p style={{ whiteSpace: 'pre-wrap' }}>{record.parameters || record.observations}</p>
                    {record.treatment && <small>Tratamiento: {record.treatment}</small>}
                    <small>Profesional: {record.doctorName}</small>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="medical-file-card full">
          <div className="card-heading">
            <Pill size={16} />
            <span>Historial de recetas</span>
          </div>
          {sortedPrescriptions.length === 0 ? (
            <p>Todavia no hay recetas emitidas para este paciente.</p>
          ) : (
            <div className="medical-rx-list">
              {sortedPrescriptions.map((prescription) => (
                <ElectronicPrescriptionCard
                  key={prescription.id}
                  prescription={prescription}
                  compact={compactPrescriptions}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
