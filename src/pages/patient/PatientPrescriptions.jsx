import { useMemo, useState } from 'react';
import { FileText, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePatients } from '../../context/PatientContext';
import ElectronicPrescriptionCard from '../../components/ElectronicPrescriptionCard';

export default function PatientPrescriptions() {
  const { user } = useAuth();
  const { prescriptions } = usePatients();
  const [search, setSearch] = useState('');
  const [filtro, setFiltro] = useState('todas');

  const recetas = useMemo(
    () => prescriptions.filter((prescription) => prescription.patientId === user?.id),
    [prescriptions, user?.id],
  );

  const filtradas = recetas
    .filter((prescription) => filtro === 'todas' || prescription.status === filtro)
    .filter((prescription) =>
      `${prescription.summary} ${prescription.doctorName} ${prescription.generalInstructions || ''}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    );

  const filtros = [
    { key: 'todas', label: 'Todas' },
    { key: 'activa', label: 'Activas' },
    { key: 'vencida', label: 'Vencidas' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1>Mis recetas electronicas</h1>
        <p>Visualiza tu historial, descarga el PDF y reenvia la receta cuando lo necesites</p>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="form-control"
            style={{ paddingLeft: 38 }}
            placeholder="Buscar por medicamento o medico..."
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

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {filtradas.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
            <FileText size={40} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
            <p>No se encontraron recetas.</p>
          </div>
        ) : (
          filtradas.map((prescription) => (
            <ElectronicPrescriptionCard
              key={prescription.id}
              prescription={prescription}
              compact={false}
            />
          ))
        )}
      </div>
    </div>
  );
}
