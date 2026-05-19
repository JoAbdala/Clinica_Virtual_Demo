import { useState } from 'react';
import { usePatients } from '../../context/PatientContext';
import { Users, Search, Activity, FileText } from 'lucide-react';

export default function AdminPatientManagement() {
  const { patients } = usePatients();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredPatients = patients.filter(pat => 
    pat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (pat.dni && pat.dni.toString().includes(searchTerm)) ||
    (pat.email && pat.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="admin-management">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 }}>
        <div>
          <h1 className="text-2xl font-bold">Gestión de Pacientes</h1>
          <p className="text-secondary">Visión general de los pacientes registrados en la clínica</p>
        </div>
      </div>

      <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 30 }}>
        <div className="stat-card card">
          <div className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent)' }}>
            <Users size={24} />
          </div>
          <div className="stat-value">{patients.length}</div>
          <div className="stat-label">Pacientes Registrados</div>
        </div>
        <div className="stat-card card">
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
            <Activity size={24} />
          </div>
          <div className="stat-value">{patients.filter(p => p.lastVisit !== 'Sin visitas').length}</div>
          <div className="stat-label">Con Atenciones</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 20px', borderBottom: '1px solid var(--border)' }}>
          <h3 className="font-semibold">Listado de Pacientes</h3>
          <div className="search-box" style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input 
              type="text" 
              placeholder="Buscar por nombre, DNI..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: 40, width: 300 }}
              className="form-control"
            />
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Paciente</th>
                <th>DNI / Edad</th>
                <th>Contacto</th>
                <th>Obra Social</th>
                <th>Última Visita</th>
              </tr>
            </thead>
            <tbody>
              {filteredPatients.map((pat) => (
                <tr key={pat.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className="avatar-sm" style={{ background: 'var(--bg-hover)', color: 'var(--text-primary)' }}>
                        {pat.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                      </div>
                      <div>
                        <div className="font-medium">{pat.name}</div>
                        <div className="text-xs text-secondary">{pat.email}</div>
                        <div className="text-xs" style={{ color: 'var(--warning)', marginTop: 2, fontWeight: 600 }}>
                          🔑 Contraseña: {pat.password || 'paciente123'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="text-sm font-medium">{pat.dni}</div>
                    <div className="text-xs text-secondary">{pat.age} años</div>
                  </td>
                  <td>
                    <div className="text-sm">{pat.phone}</div>
                    <div className="text-xs text-secondary">{pat.address}</div>
                  </td>
                  <td>
                    <div className="badge-outline">
                      <FileText size={12} /> {pat.insurance || 'Particular'}
                    </div>
                  </td>
                  <td>
                    <div className="text-sm">{pat.lastVisit}</div>
                  </td>
                </tr>
              ))}
              {filteredPatients.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-secondary)' }}>
                    No se encontraron pacientes que coincidan con la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
