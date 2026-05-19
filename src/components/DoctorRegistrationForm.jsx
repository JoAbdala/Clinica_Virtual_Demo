import { useState } from 'react';
import { useDoctors } from '../context/DoctorContext';
import { X, Save, Stethoscope, Mail, Lock, Phone, CreditCard, Award, User } from 'lucide-react';

export default function DoctorRegistrationForm({ onClose, onSuccess }) {
  const { addDoctor } = useDoctors();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    specialty: '',
    license: '',
    phone: '',
    fee: '',
    description: ''
  });

  const specialties = [
    'Cardiologia', 'Pediatria', 'Traumatologia', 'Clinica Medica', 
    'Ginecologia', 'Dermatologia', 'Neurologia', 'Psiquiatria', 
    'Oftalmologia', 'Cirugia General', 'Urologia', 'Endocrinologia'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Validaciones básicas
    if (!formData.name || !formData.email || !formData.password || !formData.specialty || !formData.license) {
      setError('Por favor complete todos los campos obligatorios.');
      setLoading(false);
      return;
    }

    try {
      addDoctor({
        ...formData,
        fee: Number(formData.fee) || 0,
        available: true
      });
      if (onSuccess) onSuccess(formData.email, formData.password);
      else onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="registration-form">
      <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 className="text-xl font-bold">Registrar Profesional</h2>
        <button onClick={onClose} className="icon-btn"><X size={20} /></button>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: 20 }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
          <div className="form-group">
            <label><User size={14} /> Nombre Completo *</label>
            <input 
              type="text" 
              name="name"
              placeholder="Ej: Dr. Carlos Gomez" 
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label><Mail size={14} /> Correo Electrónico *</label>
            <input 
              type="email" 
              name="email"
              placeholder="correo@ejemplo.com" 
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label><Lock size={14} /> Contraseña de Acceso *</label>
            <input 
              type="password" 
              name="password"
              placeholder="Mínimo 6 caracteres" 
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label><Stethoscope size={14} /> Especialidad *</label>
            <select 
              name="specialty" 
              value={formData.specialty}
              onChange={handleChange}
              required
            >
              <option value="">Seleccione...</option>
              {specialties.sort().map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label><Award size={14} /> Matrícula Nacional/Provincial *</label>
            <input 
              type="text" 
              name="license"
              placeholder="Ej: MN-12345" 
              value={formData.license}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label><Phone size={14} /> Teléfono de Contacto</label>
            <input 
              type="text" 
              name="phone"
              placeholder="+54 9..." 
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label><CreditCard size={14} /> Honorarios de Consulta ($)</label>
            <input 
              type="number" 
              name="fee"
              placeholder="7500" 
              value={formData.fee}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-group" style={{ marginTop: 15 }}>
          <label>Breve Resumen Profesional</label>
          <textarea 
            name="description"
            rows="3"
            placeholder="Experiencia, enfoque médico, etc."
            value={formData.description}
            onChange={handleChange}
          ></textarea>
        </div>

        <div className="modal-footer" style={{ marginTop: 25, display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Registrando...' : <><Save size={18} /> Guardar Profesional</>}
          </button>
        </div>
      </form>
    </div>
  );
}
