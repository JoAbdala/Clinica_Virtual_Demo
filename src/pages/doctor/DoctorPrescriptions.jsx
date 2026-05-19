import { useState } from 'react';
import { Plus, FileBadge2, Search } from 'lucide-react';
import PrescriptionForm from '../../components/PrescriptionForm';
import ElectronicPrescriptionCard from '../../components/ElectronicPrescriptionCard';
import { usePatients } from '../../context/PatientContext';

export default function DoctorPrescriptions() {
  const { prescriptions } = usePatients();
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');

  const filtradas = prescriptions.filter((prescription) =>
    `${prescription.patientName} ${prescription.doctorName} ${prescription.summary}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Recetas electronicas</h1>
          <p>Emite, visualiza, descarga y comparte recetas profesionales dentro de Clínica Excelsius</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> Emitir receta
        </button>
      </div>

      <div style={{ position: 'relative', marginBottom: 24 }}>
        <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          className="form-control"
          style={{ paddingLeft: 38 }}
          placeholder="Buscar por paciente, profesional o medicamento..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {prescriptions.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '64px 20px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--bg-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              <FileBadge2 size={32} />
            </div>
            <div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
                Sin recetas emitidas
              </h3>
              <p>Las recetas quedaran en el historial del paciente, podran descargarse en PDF y enviarse por WhatsApp.</p>
            </div>
          </div>
        ) : filtradas.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
            <p>No se encontraron recetas.</p>
          </div>
        ) : (
          filtradas.map((prescription) => (
            <ElectronicPrescriptionCard key={prescription.id} prescription={prescription} />
          ))
        )}
      </div>

      {showForm && <PrescriptionForm onClose={() => setShowForm(false)} />}
    </div>
  );
}
