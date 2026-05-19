import { useMemo } from 'react';
import { Users, Calendar, Star, Clock, UserPlus, CalendarPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { mockDoctorStats } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import { usePatients } from '../../context/PatientContext';
import { getLocalISODate } from '../../utils/storage';

function getCurrentWeekDates() {
  const today = new Date();
  const currentDay = today.getDay();
  const offsetFromMonday = currentDay === 0 ? 6 : currentDay - 1;
  const monday = new Date(today);
  monday.setDate(today.getDate() - offsetFromMonday);

  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + index);
    return getLocalISODate(day);
  });
}

export default function DoctorDashboard() {
  const { user } = useAuth();
  const { patients, appointments } = usePatients();
  const navigate = useNavigate();

  const myAppointments = useMemo(
    () => appointments.filter((appointment) => appointment.doctorId === user?.id),
    [appointments, user?.id],
  );

  const today = getLocalISODate();
  const turnosHoy = myAppointments.filter((appointment) => appointment.date === today);
  const listaHoy = turnosHoy.slice(0, 4);

  const weeklyDates = getCurrentWeekDates();
  const weeklyAppointments = weeklyDates.map(
    (date) => myAppointments.filter((appointment) => appointment.date === date).length,
  );
  const maxBar = Math.max(...weeklyAppointments, 1);

  const statusClass = {
    confirmado: 'status-confirmed',
    pendiente: 'status-pending',
    completado: 'status-completed',
  };
  const statusLabel = {
    confirmado: 'confirmado',
    pendiente: 'pendiente',
    completado: 'completado',
  };
  const statusPatient = {
    estable: 'status-stable',
    seguimiento: 'status-monitoring',
    critico: 'status-critical',
    crítico: 'status-critical',
  };
  const dias = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'];

  const patientsCount = patients.length;
  const recentPatients = patients.slice(-5).reverse();
  const pendingAppointments = myAppointments.filter(
    (appointment) => appointment.status === 'pendiente',
  ).length;

  return (
    <div>
      <div className="page-header">
        <h1>Buenos dias, {user?.name} 👋</h1>
        <p>Aqui esta tu resumen clinico de hoy</p>
      </div>

      <div className="grid-4" style={{ marginBottom: 24 }}>
        {[
          {
            icon: <Calendar size={22} color="var(--accent-light)" />,
            bg: 'rgba(99,102,241,0.15)',
            value: turnosHoy.length,
            label: 'Turnos de hoy',
            change: 'En tiempo real',
            up: true,
          },
          {
            icon: <Users size={22} color="var(--success)" />,
            bg: 'rgba(16,185,129,0.15)',
            value: patientsCount,
            label: 'Total de pacientes',
            change: patientsCount > 0 ? `${patientsCount} registrados` : 'Sin registros',
            up: true,
          },
          {
            icon: <Clock size={22} color="var(--warning)" />,
            bg: 'rgba(245,158,11,0.15)',
            value: pendingAppointments,
            label: 'Turnos pendientes',
            change: pendingAppointments > 0 ? 'Requieren atencion' : 'Sin pendientes',
            up: pendingAppointments === 0,
          },
          {
            icon: <Star size={22} color="#f59e0b" />,
            bg: 'rgba(245,158,11,0.15)',
            value: mockDoctorStats.avgRating,
            label: 'Calificacion promedio',
            change: 'Estable',
            up: true,
          },
        ].map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-icon" style={{ background: stat.bg }}>
              {stat.icon}
            </div>
            <div className="stat-info">
              <div className="value">{stat.value}</div>
              <div className="label">{stat.label}</div>
              <div className={`change ${stat.up ? 'up' : 'down'}`}>{stat.change}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ gap: 24 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Agenda de hoy</h2>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/doctor/turnos')}>
              Ver todos
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {listaHoy.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 12 }}>
                  Sin turnos programados para hoy.
                </p>
                <button className="btn btn-primary btn-sm" onClick={() => navigate('/doctor/turnos')}>
                  <CalendarPlus size={14} /> Agendar Turno
                </button>
              </div>
            ) : (
              listaHoy.map((appointment) => (
                <div key={appointment.id} style={{ display: 'flex', gap: 12, padding: '12px 14px', background: 'var(--bg-hover)', borderRadius: 10 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      background: 'linear-gradient(135deg, var(--accent), var(--accent-light))',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: 13,
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {appointment.patientName.split(' ').map((word) => word[0]).join('')}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{appointment.patientName}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {appointment.time} hs · {appointment.type}
                    </div>
                  </div>
                  <span className={`status ${statusClass[appointment.status] || ''}`}>
                    {statusLabel[appointment.status] || appointment.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Turnos por semana</h2>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Esta semana</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 120, marginBottom: 12 }}>
            {weeklyAppointments.map((value, index) => (
              <div key={index} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>{value}</div>
                <div
                  style={{
                    width: '100%',
                    background:
                      weeklyDates[index] === today
                        ? 'linear-gradient(to top, var(--accent), var(--accent-light))'
                        : 'var(--bg-hover)',
                    borderRadius: '6px 6px 0 0',
                    height: `${(value / maxBar) * 85}%`,
                    transition: 'height 0.5s',
                    minHeight: 8,
                    border: weeklyDates[index] === today ? 'none' : '1px solid var(--border)',
                  }}
                />
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {dias.map((day, index) => (
              <div
                key={index}
                style={{
                  flex: 1,
                  textAlign: 'center',
                  fontSize: 11,
                  fontWeight: weeklyDates[index] === today ? 700 : 400,
                  color: weeklyDates[index] === today ? 'var(--accent-light)' : 'var(--text-muted)',
                }}
              >
                {day}
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Pacientes recientes</h2>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/doctor/pacientes')}>
              Ver todos
            </button>
          </div>
          <div className="table-wrap">
            {patients.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
                  No hay pacientes registrados
                </p>
                <button className="btn btn-primary btn-sm" onClick={() => navigate('/doctor/pacientes')}>
                  <UserPlus size={14} /> Registrar mi primer paciente
                </button>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Paciente</th>
                    <th>DNI</th>
                    <th>Edad</th>
                    <th>Motivo / Diagnostico</th>
                    <th>Ultima visita</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPatients.map((patient) => (
                    <tr key={patient.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: '50%',
                              background: 'linear-gradient(135deg, var(--accent), var(--accent-light))',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              fontSize: 12,
                              fontWeight: 700,
                            }}
                          >
                            {patient.name.split(' ').map((word) => word[0]).join('')}
                          </div>
                          <span style={{ fontWeight: 600 }}>{patient.name}</span>
                        </div>
                      </td>
                      <td>{patient.dni}</td>
                      <td>{patient.age} anos</td>
                      <td>
                        {(patient.conditions || []).map((condition, index) => (
                          <span key={index} style={{ fontSize: 12, background: 'rgba(99,102,241,0.12)', color: 'var(--accent-light)', padding: '2px 8px', borderRadius: 20, marginRight: 4 }}>
                            {condition}
                          </span>
                        ))}
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{patient.lastVisit}</td>
                      <td>
                        <span className={`status ${statusPatient[patient.status] || ''}`}>
                          {patient.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
