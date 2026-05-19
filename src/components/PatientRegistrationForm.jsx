import { useState } from 'react';
import {
  X,
  UserPlus,
  FileText,
  Phone,
  MapPin,
  CreditCard,
  ClipboardList,
  Activity,
} from 'lucide-react';
import { usePatients } from '../context/PatientContext';

export default function PatientRegistrationForm({ onClose, onSuccess }) {
  const { patients, addPatient } = usePatients();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    dni: '',
    age: '',
    phone: '',
    address: '',
    insurance: '',
    history: '',
    reason: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const validate = () => {
    const newErrors = {};
    const normalizedEmail = formData.email.trim().toLowerCase();
    const normalizedDni = formData.dni.trim();

    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(formData.name.trim())) {
      newErrors.name = 'El nombre solo debe contener letras.';
    }

    const emailRegex =
      /^[a-zA-Z0-9._%+-]+@(gmail|hotmail|yahoo|outlook|icloud|live|msn)\.(com|net|org|ar|es)$/i;
    if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Use un correo valido (ej: gmail, hotmail o yahoo).';
    } else if (
      patients.some((patient) => patient.email?.trim().toLowerCase() === normalizedEmail)
    ) {
      newErrors.email = 'Ese correo ya esta registrado.';
    }

    if (!/^\d{7,10}$/.test(formData.dni)) {
      newErrors.dni = 'El DNI debe ser numerico (7-10 digitos).';
    } else if (patients.some((patient) => String(patient.dni).trim() === normalizedDni)) {
      newErrors.dni = 'Ese DNI ya esta registrado.';
    }

    const numericAge = Number(formData.age);
    if (!Number.isFinite(numericAge) || numericAge <= 0 || numericAge > 120) {
      newErrors.age = 'Ingrese una edad valida.';
    }

    if (!/^\+?[\d\s-]{8,20}$/.test(formData.phone)) {
      newErrors.phone = 'Numero de telefono invalido.';
    }

    if (formData.password.length < 6) {
      newErrors.password = 'La contrasena debe tener al menos 6 caracteres.';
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

    try {
      addPatient({
        ...formData,
        age: Number(formData.age),
        role: 'patient',
        conditions: formData.reason ? [formData.reason] : [],
        bloodType: 'N/A',
      });
      if (onSuccess) onSuccess(formData.email, formData.password);
      else onClose();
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
          maxWidth: 600,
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
              background: 'rgba(99,102,241,0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-light)',
            }}
          >
            <UserPlus size={24} />
          </div>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Registrar Nuevo Paciente</h2>
            <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: 14 }}>
              Complete los datos para dar de alta al paciente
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
              <FileText size={14} color="var(--accent-light)" /> Nombre y Apellido
            </label>
            <input
              type="text"
              name="name"
              className="form-control"
              style={errors.name ? inputErrorStyle : {}}
              placeholder="Ej: Juan Perez"
              value={formData.name}
              onChange={handleChange}
              required
            />
            {errors.name && <div style={errorTextStyle}>{errors.name}</div>}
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
                <Activity size={14} color="var(--accent-light)" /> Correo electronico
              </label>
              <input
                type="email"
                name="email"
                className="form-control"
                style={errors.email ? inputErrorStyle : {}}
                placeholder="ejemplo@email.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
              {errors.email && <div style={errorTextStyle}>{errors.email}</div>}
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
                <Activity size={14} color="var(--accent-light)" /> Contrasena de acceso
              </label>
              <input
                type="password"
                name="password"
                className="form-control"
                style={errors.password ? inputErrorStyle : {}}
                placeholder="Minimo 6 caracteres"
                value={formData.password}
                onChange={handleChange}
                required
              />
              {errors.password && <div style={errorTextStyle}>{errors.password}</div>}
            </div>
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
                <CreditCard size={14} color="var(--accent-light)" /> DNI
              </label>
              <input
                type="text"
                name="dni"
                className="form-control"
                style={errors.dni ? inputErrorStyle : {}}
                placeholder="Sin puntos"
                value={formData.dni}
                onChange={handleChange}
                required
              />
              {errors.dni && <div style={errorTextStyle}>{errors.dni}</div>}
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
                <Activity size={14} color="var(--accent-light)" /> Edad
              </label>
              <input
                type="number"
                name="age"
                className="form-control"
                style={errors.age ? inputErrorStyle : {}}
                placeholder="Ej: 35"
                value={formData.age}
                onChange={handleChange}
                required
              />
              {errors.age && <div style={errorTextStyle}>{errors.age}</div>}
            </div>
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
                <Phone size={14} color="var(--accent-light)" /> Telefono
              </label>
              <input
                type="tel"
                name="phone"
                className="form-control"
                style={errors.phone ? inputErrorStyle : {}}
                placeholder="Ej: +54 9 11..."
                value={formData.phone}
                onChange={handleChange}
                required
              />
              {errors.phone && <div style={errorTextStyle}>{errors.phone}</div>}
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
                <CreditCard size={14} color="var(--accent-light)" /> Obra Social / Prepaga
              </label>
              <input
                type="text"
                name="insurance"
                className="form-control"
                placeholder="Ej: OSDE, Galeno..."
                value={formData.insurance}
                onChange={handleChange}
                required
              />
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
              <MapPin size={14} color="var(--accent-light)" /> Direccion
            </label>
            <input
              type="text"
              name="address"
              className="form-control"
              placeholder="Calle, numero, ciudad"
              value={formData.address}
              onChange={handleChange}
              required
            />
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
              <ClipboardList size={14} color="var(--accent-light)" /> Motivo de consulta
            </label>
            <input
              type="text"
              name="reason"
              className="form-control"
              placeholder="Ej: Dolor lumbar, control anual..."
              value={formData.reason}
              onChange={handleChange}
              required
            />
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
              <ClipboardList size={14} color="var(--accent-light)" /> Historial Clinico (Antecedentes)
            </label>
            <textarea
              name="history"
              className="form-control"
              style={{ minHeight: 100, resize: 'vertical' }}
              placeholder="Describa antecedentes medicos relevantes..."
              value={formData.history}
              onChange={handleChange}
            />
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
              Registrar Paciente
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
