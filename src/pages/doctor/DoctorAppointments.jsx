import { useState } from 'react';
import { Calendar, Clock, Video, MapPin, CalendarPlus, MessageCircle } from 'lucide-react';
import AppointmentForm from '../../components/AppointmentForm';
import MedicalRecordForm from '../../components/MedicalRecordForm';
import { usePatients } from '../../context/PatientContext';

function getWhatsAppPhone(phone = '') {
  return phone.replace(/\D/g, '');
}

export default function DoctorAppointments() {
  const { appointments, patients } = usePatients();
  const [filtro, setFiltro] = useState('todos');
  const [showForm, setShowForm] = useState(false);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState(null);

  const handleCardClick = (patientId) => {
    setSelectedPatientId(patientId);
    setShowRecordForm(true);
  };

  const handleWhatsApp = (appointment) => {
    const patient = patients.find((candidate) => candidate.id === appointment.patientId);
    const phone = getWhatsAppPhone(patient?.phone);

    if (!phone) {
      return;
    }

    const message = encodeURIComponent(
      `Hola ${appointment.patientName}, te recordamos tu turno en Clínica Excelsius el dia ${appointment.date} a las ${appointment.time} hs para "${appointment.reason}". Te esperamos.`,
    );

    window.open(`https://wa.me/${phone}?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  const filtrados =
    filtro === 'todos'
      ? appointments
      : appointments.filter((appointment) => appointment.status === filtro);

  const statusClass = {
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
    { key: 'pendiente', label: 'Pendientes' },
    { key: 'confirmado', label: 'Confirmados' },
    { key: 'completado', label: 'Completados' },
    { key: 'cancelado', label: 'Cancelados' },
  ];

  return (
    <div>
      <div
        className="page-header"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}
      >
        <div>
          <h1>Gestion de Turnos</h1>
          <p>Revisa y gestiona la agenda de tus pacientes registrados</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <CalendarPlus size={18} /> Agendar Nuevo Turno
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {filtros.map((item) => (
          <button
            key={item.key}
            onClick={() => setFiltro(item.key)}
            className={`btn btn-sm ${filtro === item.key ? 'btn-primary' : 'btn-outline'}`}
          >
            {item.label} (
            {item.key === 'todos'
              ? appointments.length
              : appointments.filter((appointment) => appointment.status === item.key).length}
            )
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {appointments.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '64px 20px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--bg-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              <Calendar size={32} />
            </div>
            <div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
                Agenda Vacia
              </h3>
              <p>No hay turnos registrados en el sistema dinamico.</p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>
              Agendar mi primer turno
            </button>
          </div>
        ) : filtrados.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
            <p>No se encontraron turnos en la categoria seleccionada.</p>
          </div>
        ) : (
          filtrados.map((appointment) => {
            const patient = patients.find((candidate) => candidate.id === appointment.patientId);
            const canSendReminder = Boolean(getWhatsAppPhone(patient?.phone));

            return (
              <div 
                key={appointment.id} 
                className="card" 
                style={{ display: 'flex', gap: 16, alignItems: 'flex-start', cursor: 'pointer', transition: 'transform 0.2s' }}
                onClick={() => handleCardClick(appointment.patientId)}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    background: 'linear-gradient(135deg, var(--accent), var(--accent-light))',
                    borderRadius: 14,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 700,
                    fontSize: 16,
                    flexShrink: 0,
                  }}
                >
                  {appointment.patientName.split(' ').map((word) => word[0]).join('')}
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
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{appointment.patientName}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                        {appointment.reason}
                      </div>
                    </div>
                    <span className={`status ${statusClass[appointment.status] || ''}`}>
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

                  <div style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    {appointment.type === 'Videollamada' && (
                      <button
                        className="btn btn-sm"
                        style={{
                          background: 'var(--accent)',
                          color: 'white',
                          border: 'none'
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(`https://meet.jit.si/Excelsius_Consulta_${appointment.id}`, '_blank');
                        }}
                      >
                        <Video size={14} /> Unirse a Videollamada
                      </button>
                    )}
                    <button
                      className="btn btn-sm btn-outline"
                      style={{
                        color: canSendReminder ? '#25D366' : 'var(--text-muted)',
                        borderColor: canSendReminder ? '#25D366' : 'var(--border)',
                        background: canSendReminder ? 'rgba(37,211,102,0.05)' : 'transparent',
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleWhatsApp(appointment);
                      }}
                      disabled={!canSendReminder}
                    >
                      <MessageCircle size={14} /> Enviar Recordatorio WhatsApp
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {showForm && <AppointmentForm onClose={() => setShowForm(false)} />}
      {showRecordForm && (
        <MedicalRecordForm 
          onClose={() => setShowRecordForm(false)} 
          preselectedPatientId={selectedPatientId} 
        />
      )}
    </div>
  );
}
