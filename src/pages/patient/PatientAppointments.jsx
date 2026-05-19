import { useMemo, useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Calendar, Clock, Video, MapPin, Plus, X, ChevronRight } from 'lucide-react';
import { useDoctors } from '../../context/DoctorContext';
import { useAuth } from '../../context/AuthContext';
import { usePatients } from '../../context/PatientContext';
import { getLocalISODate } from '../../utils/storage';

const HORARIOS = [
  '08:00',
  '08:30',
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
];

function sortAppointmentsByDate(left, right) {
  return `${left.date}T${left.time}`.localeCompare(`${right.date}T${right.time}`);
}

export default function PatientAppointments() {
  const { user } = useAuth();
  const { doctors } = useDoctors();
  const { appointments, addAppointment } = usePatients();
  const [showModal, setShowModal] = useState(false);
  const [filtro, setFiltro] = useState('todos');
  const [form, setForm] = useState({
    doctorId: '',
    date: '',
    type: 'Presencial',
    reason: '',
  });
  const [horarioSeleccionado, setHorarioSeleccionado] = useState('');
  const [step, setStep] = useState(1);
  const [submitError, setSubmitError] = useState('');
  const location = useLocation();

  useEffect(() => {
    if (location.state?.autoOpenNewAppointment) {
      setTimeout(() => {
        setShowModal(true);
      }, 0);
      window.history.replaceState({}, document.title); // clear state
    }
  }, [location]);

  const turnos = useMemo(
    () =>
      appointments
        .filter((appointment) => appointment.patientId === user?.id)
        .slice()
        .sort(sortAppointmentsByDate),
    [appointments, user?.id],
  );

  const filtrados =
    filtro === 'todos' ? turnos : turnos.filter((appointment) => appointment.status === filtro);

  const handleReservar = () => {
    if (!form.doctorId || !form.date || !horarioSeleccionado || !form.reason.trim()) {
      setSubmitError('Complete el medico, la fecha, el horario y el motivo del turno.');
      return;
    }

    const doctor = doctors.find((candidate) => candidate.id === Number(form.doctorId));

    try {
      addAppointment({
        patientId: user?.id,
        doctorId: Number(form.doctorId),
        patientName: user?.name ?? 'Paciente',
        doctorName: doctor?.name ?? 'Profesional',
        specialty: doctor?.specialty ?? 'Clinica medica',
        date: form.date,
        time: horarioSeleccionado,
        status: 'pendiente',
        type: form.type,
        reason: form.reason.trim(),
        notes: '',
      });

      setShowModal(false);
      setForm({ doctorId: '', date: '', type: 'Presencial', reason: '' });
      setHorarioSeleccionado('');
      setStep(1);
      setSubmitError('');
    } catch (error) {
      setSubmitError(error.message);
    }
  };

  const statusStyle = {
    confirmado: 'status-confirmed',
    pendiente: 'status-pending',
    completado: 'status-completed',
    cancelado: 'status-cancelled',
  };
  const statusLabel = {
    confirmado: 'confirmado',
    pendiente: 'pendiente',
    completado: 'completado',
    cancelado: 'cancelado',
  };
  const filtros = [
    { key: 'todos', label: 'Todos' },
    { key: 'confirmado', label: 'Confirmados' },
    { key: 'pendiente', label: 'Pendientes' },
    { key: 'completado', label: 'Completados' },
  ];

  return (
    <div>
      <div
        className="page-header"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}
      >
        <div>
          <h1>Mis turnos</h1>
          <p>Gestiona y solicita tus turnos medicos</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setShowModal(true);
            setStep(1);
            setSubmitError('');
          }}
        >
          <Plus size={16} /> Solicitar turno
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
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

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtrados.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-secondary)' }}>
            <Calendar size={40} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
            <p>No se encontraron turnos.</p>
          </div>
        )}

        {filtrados.map((appointment) => (
          <div key={appointment.id} className="card" style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
            <div
              style={{
                width: 52,
                height: 52,
                background: 'linear-gradient(135deg, var(--accent), var(--accent-light))',
                borderRadius: 14,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 700,
                fontSize: 18,
                flexShrink: 0,
              }}
            >
              {appointment.doctorName?.split(' ').slice(-1)[0]?.[0] ?? 'D'}
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{appointment.doctorName}</div>
                  <div style={{ fontSize: 13, color: 'var(--accent-light)', marginTop: 2 }}>
                    {appointment.specialty}
                  </div>
                </div>
                <span className={`status ${statusStyle[appointment.status] || ''}`}>
                  {statusLabel[appointment.status] || appointment.status}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 16, marginTop: 10, flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: 'var(--text-secondary)' }}>
                  <Calendar size={13} /> {appointment.date}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: 'var(--text-secondary)' }}>
                  <Clock size={13} /> {appointment.time} hs
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: 'var(--text-secondary)' }}>
                  {appointment.type === 'Videollamada' ? <Video size={13} /> : <MapPin size={13} />} {appointment.type}
                </span>
              </div>
              {appointment.reason && (
                <div
                  style={{
                    marginTop: 8,
                    fontSize: 13,
                    color: 'var(--text-secondary)',
                    background: 'var(--bg-hover)',
                    borderRadius: 8,
                    padding: '8px 12px',
                  }}
                >
                  {appointment.reason}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={(event) => event.target === event.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2>Solicitar turno - Paso {step}/2</h2>
              <button className="icon-btn" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>

            {step === 1 && (
              <div>
                <div className="form-group">
                  <label>Selecciona un medico</label>
                  <select
                    className="form-control"
                    value={form.doctorId}
                    onChange={(event) => setForm({ ...form, doctorId: event.target.value })}
                  >
                    <option value="">Elige un medico...</option>
                    {doctors.map((doctor) => (
                      <option key={doctor.id} value={doctor.id}>
                        {doctor.name} - {doctor.specialty}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Tipo de consulta</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {['Presencial', 'Videollamada'].map((type) => (
                      <button
                        key={type}
                        onClick={() => setForm({ ...form, type })}
                        className={`btn btn-sm ${form.type === type ? 'btn-primary' : 'btn-outline'}`}
                        style={{ flex: 1 }}
                      >
                        {type === 'Videollamada' ? <Video size={14} /> : <MapPin size={14} />} {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label>Fecha</label>
                  <input
                    className="form-control"
                    type="date"
                    min={getLocalISODate()}
                    value={form.date}
                    onChange={(event) => setForm({ ...form, date: event.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Motivo de la consulta</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder="Describe brevemente tus sintomas o el motivo..."
                    value={form.reason}
                    onChange={(event) => setForm({ ...form, reason: event.target.value })}
                  />
                </div>

                {submitError && <div className="error-msg">{submitError}</div>}

                <button
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => {
                    if (form.doctorId && form.date && form.reason.trim()) {
                      setStep(2);
                      setSubmitError('');
                    } else {
                      setSubmitError('Complete el medico, la fecha y el motivo para continuar.');
                    }
                  }}
                >
                  Continuar <ChevronRight size={16} />
                </button>
              </div>
            )}

            {step === 2 && (
              <div>
                <div style={{ marginBottom: 16, padding: 14, background: 'var(--bg-hover)', borderRadius: 10 }}>
                  <div style={{ fontWeight: 600 }}>
                    {doctors.find((doctor) => doctor.id === Number(form.doctorId))?.name}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    {form.date} - {form.type}
                  </div>
                </div>

                <div className="form-group">
                  <label>Selecciona un horario disponible</label>
                  <div className="slot-grid">
                    {HORARIOS.map((time) => (
                      <div
                        key={time}
                        className={`slot ${horarioSeleccionado === time ? 'selected' : ''}`}
                        onClick={() => setHorarioSeleccionado(time)}
                      >
                        {time} hs
                      </div>
                    ))}
                  </div>
                </div>

                {submitError && <div className="error-msg">{submitError}</div>}

                <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                  <button
                    className="btn btn-outline"
                    onClick={() => setStep(1)}
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    Volver
                  </button>
                  <button
                    className="btn btn-primary"
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={handleReservar}
                    disabled={!horarioSeleccionado}
                  >
                    Confirmar turno
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
