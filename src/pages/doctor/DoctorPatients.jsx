import { useMemo, useState } from 'react';
import { Search, Phone, User, UserPlus, FileBadge2, Pill } from 'lucide-react';
import PatientRegistrationForm from '../../components/PatientRegistrationForm';
import MedicalRecordForm from '../../components/MedicalRecordForm';
import PrescriptionForm from '../../components/PrescriptionForm';
import PatientMedicalFilePanel from '../../components/PatientMedicalFilePanel';
import { usePatients } from '../../context/PatientContext';

export default function DoctorPatients() {
  const { patients, appointments, medicalRecords, prescriptions } = usePatients();
  const [search, setSearch] = useState('');
  const [filtro, setFiltro] = useState('todos');
  const [selected, setSelected] = useState(null);
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [showPrescriptionForm, setShowPrescriptionForm] = useState(false);

  const filtrados = patients
    .filter((patient) => filtro === 'todos' || patient.status === filtro)
    .filter((patient) => patient.name.toLowerCase().includes(search.toLowerCase()));

  const selectedPatientRecords = useMemo(
    () => medicalRecords.filter((record) => record.patientId === selected?.id),
    [medicalRecords, selected?.id],
  );
  const selectedPatientPrescriptions = useMemo(
    () => prescriptions.filter((prescription) => prescription.patientId === selected?.id),
    [prescriptions, selected?.id],
  );
  const selectedPatientAppointments = useMemo(
    () => appointments.filter((appointment) => appointment.patientId === selected?.id),
    [appointments, selected?.id],
  );

  const statusClass = {
    estable: 'status-stable',
    seguimiento: 'status-monitoring',
    critico: 'status-critical',
    crítico: 'status-critical',
  };
  const statusLabel = {
    estable: 'Estable',
    seguimiento: 'Seguimiento',
    critico: 'Critico',
    crítico: 'Critico',
  };
  const filtros = [
    { key: 'todos', label: 'Todos' },
    { key: 'estable', label: 'Estables' },
    { key: 'seguimiento', label: 'Seguimiento' },
    { key: 'critico', label: 'Criticos' },
  ];

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1>Mis pacientes</h1>
          <p>Registra pacientes y accede a la ficha medica compartida</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowRegisterForm(true)}>
          <UserPlus size={18} /> Nuevo Paciente
        </button>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="form-control"
            style={{ paddingLeft: 38 }}
            placeholder="Buscar pacientes..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        {filtros.map((item) => (
          <button
            key={item.key}
            onClick={() => setFiltro(item.key)}
            className={`btn btn-sm ${filtro === item.key ? 'btn-primary' : 'btn-outline'}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid-2" style={{ gap: 16 }}>
        {patients.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '64px 20px', color: 'var(--text-secondary)', gridColumn: 'span 2', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--bg-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              <User size={32} />
            </div>
            <div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>No hay pacientes registrados</h3>
              <p>El alta de pacientes empieza desde el boton de registro y luego el paciente puede reservar con cualquier medico.</p>
            </div>
            <button className="btn btn-primary" onClick={() => setShowRegisterForm(true)} style={{ marginTop: 8 }}>
              <UserPlus size={18} /> Registrar mi primer paciente
            </button>
          </div>
        ) : filtrados.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)', gridColumn: 'span 2' }}>
            <p>No se encontraron pacientes que coincidan con la busqueda.</p>
          </div>
        ) : (
          filtrados.map((patient) => (
            <div
              key={patient.id}
              className="card"
              style={{
                cursor: 'pointer',
                transition: 'all 0.2s',
                border: selected?.id === patient.id ? '1px solid var(--accent)' : undefined,
              }}
              onClick={() => setSelected(selected?.id === patient.id ? null : patient)}
            >
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), var(--accent-light))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: 16, flexShrink: 0 }}>
                  {patient.name.split(' ').map((word) => word[0]).join('')}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{patient.name}</div>
                    <span className={`status ${statusClass[patient.status] || ''}`}>
                      {statusLabel[patient.status] || patient.status}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                    DNI: {patient.dni} · Edad: {patient.age} anos
                  </div>
                  <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {(patient.conditions || []).map((condition, index) => (
                      <span key={index} style={{ fontSize: 12, background: 'rgba(99,102,241,0.12)', color: 'var(--accent-light)', padding: '2px 8px', borderRadius: 20 }}>
                        {condition}
                      </span>
                    ))}
                  </div>

                  {selected?.id === patient.id && (
                    <div style={{ marginTop: 18, paddingTop: 18, borderTop: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
                        <button className="btn btn-outline btn-sm">
                          <Phone size={13} /> Llamar
                        </button>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={(event) => {
                            event.stopPropagation();
                            setShowRecordForm(true);
                          }}
                        >
                          <FileBadge2 size={13} /> Nueva evolucion
                        </button>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={(event) => {
                            event.stopPropagation();
                            setShowPrescriptionForm(true);
                          }}
                        >
                          <Pill size={13} /> Emitir receta
                        </button>
                      </div>

                      <PatientMedicalFilePanel
                        patient={patient}
                        appointments={selectedPatientAppointments}
                        medicalRecords={selectedPatientRecords}
                        prescriptions={selectedPatientPrescriptions}
                        onAddMedicalRecord={() => setShowRecordForm(true)}
                        onAddPrescription={() => setShowPrescriptionForm(true)}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showRegisterForm && <PatientRegistrationForm onClose={() => setShowRegisterForm(false)} />}
      {showRecordForm && selected && (
        <MedicalRecordForm
          onClose={() => setShowRecordForm(false)}
          preselectedPatientId={selected.id}
        />
      )}
      {showPrescriptionForm && selected && (
        <PrescriptionForm
          onClose={() => setShowPrescriptionForm(false)}
          preselectedPatientId={selected.id}
        />
      )}
    </div>
  );
}
