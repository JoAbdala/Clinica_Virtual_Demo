import { useState } from 'react';
import { X, Pill, Activity, Clock, User, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePatients } from '../context/PatientContext';

function createItem() {
  return {
    medication: '',
    presentation: '',
    quantity: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: '',
  };
}

export default function PrescriptionForm({ onClose, preselectedPatientId = '' }) {
  const { user } = useAuth();
  const { patients, addPrescription } = usePatients();
  const [formData, setFormData] = useState({
    patientId: preselectedPatientId ? String(preselectedPatientId) : '',
    generalInstructions: '',
    items: [createItem()],
  });
  const [errors, setErrors] = useState({});
  const [suggestions, setSuggestions] = useState({}); // { index: [results] }
  const [loadingSearch, setLoadingSearch] = useState({});

  const searchVademecum = async (query, index) => {
    if (query.length < 3) {
      setSuggestions((prev) => ({ ...prev, [index]: [] }));
      return;
    }
    setLoadingSearch((prev) => ({ ...prev, [index]: true }));
    try {
      const response = await fetch(`https://cima.aemps.es/cima/rest/medicamentos?nombre=${encodeURIComponent(query)}`);
      const data = await response.json();
      const results = data.resultados ? data.resultados.slice(0, 10) : [];
      setSuggestions((prev) => ({ ...prev, [index]: results }));
    } catch (err) {
      console.error('Error fetching CIMA API', err);
    } finally {
      setLoadingSearch((prev) => ({ ...prev, [index]: false }));
    }
  };

  const handleMedicationChange = (index, value) => {
    updateItem(index, 'medication', value);
    searchVademecum(value, index);
  };

  const selectMedication = (index, result) => {
    updateItem(index, 'medication', result.nombre);
    // Intentar autocompletar la presentación y dosis si hay datos útiles
    if (result.formaFarmaceutica && result.formaFarmaceutica.nombre) {
      updateItem(index, 'presentation', result.formaFarmaceutica.nombre);
    }
    setSuggestions((prev) => ({ ...prev, [index]: [] }));
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.patientId) {
      newErrors.patientId = 'Debe seleccionar un paciente.';
    }

    formData.items.forEach((item, index) => {
      if (item.medication.trim().length < 3) {
        newErrors[`medication-${index}`] = 'Ingrese un medicamento valido.';
      }
      if (!item.dosage.trim()) {
        newErrors[`dosage-${index}`] = 'Ingrese la dosis.';
      }
      if (!item.frequency.trim()) {
        newErrors[`frequency-${index}`] = 'Ingrese la frecuencia.';
      }
      if (!item.duration.trim()) {
        newErrors[`duration-${index}`] = 'Ingrese la duracion.';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const updateItem = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    }));

    const errorKey = `${field}-${index}`;
    if (errors[errorKey]) {
      setErrors((prev) => ({ ...prev, [errorKey]: '' }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    addPrescription({
      patientId: Number(formData.patientId),
      doctorId: user?.id ?? 5,
      doctorName: user?.name ?? 'Dra. Paola Navarro',
      doctorLicense: user?.license ?? 'Matricula no informada',
      doctorSpecialty: user?.specialty ?? 'Clinica Medica',
      doctorPhone: user?.phone ?? '',
      doctorEmail: user?.email ?? '',
      generalInstructions: formData.generalInstructions.trim(),
      items: formData.items,
      status: 'activa',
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
          maxWidth: 840,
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
            <Pill size={24} />
          </div>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Nueva Receta Profesional</h2>
            <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: 14 }}>
              Formato listo para PDF, QR, historial y WhatsApp del paciente
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 13, fontWeight: 600 }}>
              <User size={14} color="var(--accent-light)" /> Paciente
            </label>
            <select
              name="patientId"
              className="form-control"
              style={errors.patientId ? inputErrorStyle : {}}
              value={formData.patientId}
              onChange={(event) => setFormData((prev) => ({ ...prev, patientId: event.target.value }))}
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

          {formData.items.map((item, index) => (
            <section key={index} className="card" style={{ padding: 20, background: 'var(--bg-hover)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div style={{ fontWeight: 700 }}>Medicamento {index + 1}</div>
                {formData.items.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        items: prev.items.filter((_, itemIndex) => itemIndex !== index),
                      }))
                    }
                  >
                    <Trash2 size={14} /> Quitar
                  </button>
                )}
              </div>

              <div className="grid-2" style={{ gap: 16 }}>
                <div className="form-group" style={{ position: 'relative' }}>
                  <label><Activity size={14} color="var(--accent-light)" /> Medicamento (Búsqueda Vademécum)</label>
                  <input
                    type="text"
                    className="form-control"
                    style={errors[`medication-${index}`] ? inputErrorStyle : {}}
                    placeholder="Ej: Amoxicilina"
                    value={item.medication}
                    onChange={(event) => handleMedicationChange(index, event.target.value)}
                    required
                  />
                  {loadingSearch[index] && <div style={{ fontSize: 11, color: 'var(--text-muted)', position: 'absolute', right: 10, top: 35 }}>Buscando...</div>}
                  {suggestions[index]?.length > 0 && (
                    <div style={{
                      position: 'absolute', top: '100%', left: 0, right: 0,
                      background: 'var(--bg-card)', border: '1px solid var(--border)',
                      borderRadius: '0 0 8px 8px', zIndex: 10, maxHeight: 150, overflowY: 'auto',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                    }}>
                      {suggestions[index].map((res) => (
                        <div
                          key={res.nregistro}
                          onClick={() => selectMedication(index, res)}
                          style={{ padding: '8px 12px', fontSize: 13, cursor: 'pointer', borderBottom: '1px solid var(--border)' }}
                          onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                          <div style={{ fontWeight: 600 }}>{res.nombre}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{res.labtitular}</div>
                        </div>
                      ))}
                    </div>
                  )}
                  {errors[`medication-${index}`] && <div style={errorTextStyle}>{errors[`medication-${index}`]}</div>}
                </div>
                <div className="form-group">
                  <label>Presentacion</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Ej: Comp. 500 mg"
                    value={item.presentation}
                    onChange={(event) => updateItem(index, 'presentation', event.target.value)}
                  />
                </div>
              </div>

              <div className="grid-4" style={{ gap: 12 }}>
                <div className="form-group">
                  <label>Dosis</label>
                  <input
                    type="text"
                    className="form-control"
                    style={errors[`dosage-${index}`] ? inputErrorStyle : {}}
                    placeholder="1 comp."
                    value={item.dosage}
                    onChange={(event) => updateItem(index, 'dosage', event.target.value)}
                    required
                  />
                  {errors[`dosage-${index}`] && <div style={errorTextStyle}>{errors[`dosage-${index}`]}</div>}
                </div>
                <div className="form-group">
                  <label>Frecuencia</label>
                  <input
                    type="text"
                    className="form-control"
                    style={errors[`frequency-${index}`] ? inputErrorStyle : {}}
                    placeholder="Cada 8 hs"
                    value={item.frequency}
                    onChange={(event) => updateItem(index, 'frequency', event.target.value)}
                    required
                  />
                  {errors[`frequency-${index}`] && <div style={errorTextStyle}>{errors[`frequency-${index}`]}</div>}
                </div>
                <div className="form-group">
                  <label>Duracion</label>
                  <input
                    type="text"
                    className="form-control"
                    style={errors[`duration-${index}`] ? inputErrorStyle : {}}
                    placeholder="7 dias"
                    value={item.duration}
                    onChange={(event) => updateItem(index, 'duration', event.target.value)}
                    required
                  />
                  {errors[`duration-${index}`] && <div style={errorTextStyle}>{errors[`duration-${index}`]}</div>}
                </div>
                <div className="form-group">
                  <label>Cantidad</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="1 caja"
                    value={item.quantity}
                    onChange={(event) => updateItem(index, 'quantity', event.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label><Clock size={14} color="var(--accent-light)" /> Indicaciones del medicamento</label>
                <textarea
                  className="form-control"
                  style={{ minHeight: 72, resize: 'none' }}
                  placeholder="Ej: Tomar despues del desayuno y la cena"
                  value={item.instructions}
                  onChange={(event) => updateItem(index, 'instructions', event.target.value)}
                />
              </div>
            </section>
          ))}

          <button
            type="button"
            className="btn btn-outline"
            onClick={() =>
              setFormData((prev) => ({
                ...prev,
                items: [...prev.items, createItem()],
              }))
            }
            style={{ alignSelf: 'flex-start' }}
          >
            <Plus size={14} /> Agregar otro medicamento
          </button>

          <div className="form-group">
            <label>Indicaciones generales y observaciones</label>
            <textarea
              className="form-control"
              style={{ minHeight: 88, resize: 'vertical' }}
              placeholder="Reposo, controles, estudios complementarios, advertencias..."
              value={formData.generalInstructions}
              onChange={(event) =>
                setFormData((prev) => ({
                  ...prev,
                  generalInstructions: event.target.value,
                }))
              }
            />
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
            <button type="button" onClick={onClose} className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" style={{ flex: 2, justifyContent: 'center' }}>
              Generar receta profesional
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
