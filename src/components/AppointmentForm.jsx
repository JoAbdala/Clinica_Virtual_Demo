import { useState } from 'react';
import { X, Calendar, Clock, User, Video, MapPin, Clipboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePatients } from '../context/PatientContext';
import { getLocalISODate } from '../utils/storage';

export default function AppointmentForm({ onClose }) {
  const { user } = useAuth();
  const { patients, addAppointment } = usePatients();
  const [formData, setFormData] = useState({
    patientId: '',
    date: '',
    time: '',
    type: 'Presencial',
    reason: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const validate = () => {
    const newErrors = {};
    const today = getLocalISODate();

    if (!formData.patientId) {
      newErrors.patientId = 'Debe seleccionar un paciente.';
    }

    if (!formData.date) {
      newErrors.date = 'La fecha es obligatoria.';
    } else if (formData.date < today) {
      newErrors.date = 'No puede agendar turnos en fechas pasadas.';
    }

    if (!formData.time) {
      newErrors.time = 'La hora es obligatoria.';
    } else {
      const hour = Number.parseInt(formData.time.split(':')[0], 10);
      if (hour < 8 || hour > 20) {
        newErrors.time = 'El horario de atencion es de 08:00 a 20:00 hs.';
      }
    }

    if (formData.reason.trim().length < 5) {
      newErrors.reason = 'El motivo debe ser mas descriptivo (min. 5 letras).';
    } else if (!/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s,.]+$/.test(formData.reason)) {
      newErrors.reason = 'El motivo contiene caracteres no permitidos.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setSubmitError('');

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    const patient = patients.find((candidate) => candidate.id === Number(formData.patientId));

    try {
      addAppointment({
        ...formData,
        patientId: Number(formData.patientId),
        patientName: patient?.name ?? 'Paciente',
        doctorName: user?.name ?? 'Profesional',
        doctorId: user?.id ?? 5,
        specialty: user?.specialty ?? 'Clinica medica',
      });
      onClose();
    } catch (error) {
      setSubmitError(error.message);
    }
  };

  const inputErrorStyle = {
    border: '1px solid var(--danger)',
    backgroundColor: 'rgba(239,68,68,0.05)',
  };
  const errorTextStyle = {
    color: 'var(--danger)',
    fontSize: 11,
    marginTop: 4,
    fontWeight: 500,
  };

  return (
    <div
      className="modal-overlay"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.6)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: 20,
      }}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: 500,
          position: 'relative',
          padding: 32,
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 20,
            right: 20,
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
          }}
        >
          <X size={24} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'rgba(99,102,241,0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-light)',
            }}
          >
            <Calendar size={24} />
          </div>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Agendar Nuevo Turno</h2>
            <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: 14 }}>
              Asigne una cita a un paciente registrado
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="form-group">
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 8,
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              <User size={14} color="var(--accent-light)" /> Seleccionar Paciente
            </label>
            <select
              name="patientId"
              className="form-control"
              style={errors.patientId ? inputErrorStyle : {}}
              value={formData.patientId}
              onChange={handleChange}
              required
            >
              <option value="">Elija un paciente...</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.name} (DNI: {patient.dni})
                </option>
              ))}
            </select>
            {errors.patientId && <div style={errorTextStyle}>{errors.patientId}</div>}
          </div>

          <div className="grid-2" style={{ gap: 16 }}>
            <div className="form-group">
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 8,
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                <Calendar size={14} color="var(--accent-light)" /> Fecha
              </label>
              <input
                type="date"
                name="date"
                className="form-control"
                style={errors.date ? inputErrorStyle : {}}
                value={formData.date}
                onChange={handleChange}
                min={getLocalISODate()}
                required
              />
              {errors.date && <div style={errorTextStyle}>{errors.date}</div>}
            </div>
            <div className="form-group">
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 8,
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                <Clock size={14} color="var(--accent-light)" /> Hora
              </label>
              <input
                type="time"
                name="time"
                className="form-control"
                style={errors.time ? inputErrorStyle : {}}
                value={formData.time}
                onChange={handleChange}
                required
              />
              {errors.time && <div style={errorTextStyle}>{errors.time}</div>}
            </div>
          </div>

          <div className="form-group">
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 8,
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              <Video size={14} color="var(--accent-light)" /> Tipo de Consulta
            </label>
            <div style={{ display: 'flex', gap: 10 }}>
              {['Presencial', 'Videollamada'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, type }))}
                  className={`btn btn-sm ${formData.type === type ? 'btn-primary' : 'btn-outline'}`}
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  {type === 'Videollamada' ? <Video size={14} /> : <MapPin size={14} />} {type}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 8,
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              <Clipboard size={14} color="var(--accent-light)" /> Motivo de Consulta
            </label>
            <textarea
              name="reason"
              className="form-control"
              style={{ ...(errors.reason ? inputErrorStyle : {}), minHeight: 80, resize: 'none' }}
              placeholder="Describa brevemente el motivo..."
              value={formData.reason}
              onChange={handleChange}
              required
            />
            {errors.reason && <div style={errorTextStyle}>{errors.reason}</div>}
          </div>

          {submitError && <div className="error-msg">{submitError}</div>}

          <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-outline"
              style={{ flex: 1, justifyContent: 'center' }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ flex: 2, justifyContent: 'center' }}
            >
              Agendar Turno
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
