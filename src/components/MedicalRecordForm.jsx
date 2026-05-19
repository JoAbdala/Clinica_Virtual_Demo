import { useState } from 'react';
import { X, ClipboardList, FileText, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePatients } from '../context/PatientContext';

export default function MedicalRecordForm({ onClose, preselectedPatientId = '' }) {
  const { user } = useAuth();
  const { patients, addMedicalRecord } = usePatients();
  const [formData, setFormData] = useState({
    patientId: preselectedPatientId ? String(preselectedPatientId) : '',
    presentation: `Fecha y Hora: ${new Date().toLocaleString()}\nMotivo de consulta: `,
    parameters: '',
    treatment: '',
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};

    if (!formData.patientId) {
      newErrors.patientId = 'Debe seleccionar un paciente.';
    }

    if (formData.presentation.trim().length < 15) {
      newErrors.presentation = 'La presentación debe ser más específica (describa dolor/enfermedad).';
    }

    if (formData.parameters.trim().length < 10) {
      newErrors.parameters = 'Detalle los parámetros revisados y medidas.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    addMedicalRecord({
      ...formData,
      patientId: Number(formData.patientId),
      doctorId: user?.id ?? 5,
      doctorName: user?.name ?? 'Dra. Paola Navarro',
    });
    onClose();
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
          maxWidth: 550,
          maxHeight: '90vh',
          overflowY: 'auto',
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
              background: 'rgba(16,185,129,0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--success)',
            }}
          >
            <ClipboardList size={24} />
          </div>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Nueva Evolucion Medica</h2>
            <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: 14 }}>
              Registre el progreso clinico del paciente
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
              <User size={14} color="var(--success)" /> Paciente
            </label>
            <select
              name="patientId"
              className="form-control"
              style={errors.patientId ? inputErrorStyle : {}}
              value={formData.patientId}
              onChange={handleChange}
              required
            >
              <option value="">Seleccione el paciente...</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.name} (DNI: {patient.dni})
                </option>
              ))}
            </select>
            {errors.patientId && <div style={errorTextStyle}>{errors.patientId}</div>}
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
              <FileText size={14} color="var(--success)" /> Presentación del Paciente
            </label>
            <textarea
              name="presentation"
              className="form-control"
              style={{ ...(errors.presentation ? inputErrorStyle : {}), minHeight: 80, resize: 'none' }}
              placeholder="Dolor o enfermedad que refiere el paciente..."
              value={formData.presentation}
              onChange={handleChange}
              required
            />
            {errors.presentation && <div style={errorTextStyle}>{errors.presentation}</div>}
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
              <ClipboardList size={14} color="var(--success)" /> Parámetros Revisados y Medidas
            </label>
            <textarea
              name="parameters"
              className="form-control"
              style={{ ...(errors.parameters ? inputErrorStyle : {}), minHeight: 100, resize: 'none' }}
              placeholder="Detalle parámetros que revisó y las indicaciones médicas..."
              value={formData.parameters}
              onChange={handleChange}
              required
            />
            {errors.parameters && <div style={errorTextStyle}>{errors.parameters}</div>}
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
              <ClipboardList size={14} color="var(--success)" /> Receta / Tratamiento
            </label>
            <textarea
              name="treatment"
              className="form-control"
              style={{ minHeight: 80, resize: 'none' }}
              placeholder="Escriba lo que receta para el tratamiento..."
              value={formData.treatment}
              onChange={handleChange}
            />
          </div>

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
              style={{ flex: 2, justifyContent: 'center', background: 'var(--success)', border: 'none' }}
            >
              Guardar en Historia Clinica
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
