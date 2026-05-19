import { useState } from 'react';
import { useDoctors } from '../../context/DoctorContext';
import { 
  Users, UserPlus, Search, MoreVertical, Trash2, 
  Phone, ShieldCheck, Stethoscope
} from 'lucide-react';
import DoctorRegistrationForm from '../../components/DoctorRegistrationForm';

export default function AdminDoctorManagement() {
  const { doctors, deleteDoctor } = useDoctors();
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);

  const filteredDoctors = doctors.filter(doc => 
    doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.specialty.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.license.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = (id) => {
    if (window.confirm('¿Está seguro de eliminar a este profesional?')) {
      try {
        deleteDoctor(id);
      } catch (err) {
        alert(err.message);
      }
    }
  };

  return (
    <div className="admin-management">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 }}>
        <div>
          <h1 className="text-2xl font-bold">Gestión de Médicos</h1>
          <p className="text-secondary">Administra el staff profesional de la clínica</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(true)}>
          <UserPlus size={18} /> Registrar Nuevo Médico
        </button>
      </div>

      <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 30 }}>
        <div className="stat-card card">
          <div className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent)' }}>
            <Users size={24} />
          </div>
          <div className="stat-value">{doctors.length}</div>
          <div className="stat-label">Profesionales Totales</div>
        </div>
        <div className="stat-card card">
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
            <ShieldCheck size={24} />
          </div>
          <div className="stat-value">{doctors.filter(d => d.available).length}</div>
          <div className="stat-label">Activos Actualmente</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 20px', borderBottom: '1px solid var(--border)' }}>
          <h3 className="font-semibold">Listado de Profesionales</h3>
          <div className="search-box" style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input 
              type="text" 
              placeholder="Buscar por nombre, especialidad..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: 40, width: 300 }}
            />
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Médico</th>
                <th>Especialidad</th>
                <th>Matrícula</th>
                <th>Contacto</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredDoctors.map((doc) => (
                <tr key={doc.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className="avatar-sm" style={{ background: doc.color || 'var(--accent)', color: 'white' }}>
                        {doc.initials}
                      </div>
                      <div>
                        <div className="font-medium">{doc.name}</div>
                        <div className="text-xs text-secondary">{doc.email}</div>
                        <div className="text-xs" style={{ color: 'var(--warning)', marginTop: 2, fontWeight: 600 }}>
                          🔑 Contraseña: {doc.password || 'medico123'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="badge-outline">
                      <Stethoscope size={12} /> {doc.specialty}
                    </div>
                  </td>
                  <td>
                    <div className="text-sm font-mono text-secondary">{doc.license}</div>
                  </td>
                  <td>
                    <div className="text-xs">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Phone size={10} /> {doc.phone}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`status-pill ${doc.available ? 'status-online' : 'status-offline'}`}>
                      {doc.available ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="icon-btn-sm" title="Editar">
                        <MoreVertical size={16} />
                      </button>
                      <button 
                        className="icon-btn-sm text-danger" 
                        title="Eliminar"
                        onClick={() => handleDelete(doc.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredDoctors.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-secondary)' }}>
                    No se encontraron médicos que coincidan con la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: 600 }}>
            <DoctorRegistrationForm onClose={() => setShowForm(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
