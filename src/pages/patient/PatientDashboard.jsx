import { useMemo } from 'react';
import { Calendar, FileText, Heart, Activity, Clock, AlertCircle, FolderHeart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { mockVitalSigns } from '../../data/mockData';
import { useDoctors } from '../../context/DoctorContext';
import { useAuth } from '../../context/AuthContext';
import { usePatients } from '../../context/PatientContext';

function sortAppointmentsByDate(left, right) {
  return `${left.date}T${left.time}`.localeCompare(`${right.date}T${right.time}`);
}

export default function PatientDashboard() {
  const { user } = useAuth();
  const { doctors } = useDoctors();
  const { appointments, prescriptions, medicalRecords } = usePatients();
  const navigate = useNavigate();

  const misTurnos = useMemo(
    () =>
      appointments
        .filter((appointment) => appointment.patientId === user?.id)
        .slice()
        .sort(sortAppointmentsByDate),
    [appointments, user?.id],
  );
  const proximos = misTurnos.filter(
    (appointment) => !['completado', 'cancelado'].includes(appointment.status),
  );
  const proximoTurno = proximos[0];
  const misRecetas = prescriptions.filter(
    (prescription) => prescription.patientId === user?.id && prescription.status === 'activa',
  );
  const misEvoluciones = medicalRecords.filter((record) => record.patientId === user?.id);

  const hasVitalSigns = mockVitalSigns.length > 0;
  const vitales = hasVitalSigns
    ? mockVitalSigns[mockVitalSigns.length - 1]
    : { systolic: '--', diastolic: '--', heartRate: '--' };
  const maxSys = hasVitalSigns
    ? Math.max(...mockVitalSigns.map((vitalSign) => vitalSign.systolic))
    : 140;

  const statusLabel = {
    confirmado: 'CONFIRMADO',
    pendiente: 'PENDIENTE',
    completado: 'COMPLETADO',
    cancelado: 'CANCELADO',
  };

  return (
    <div>
      <div className="page-header">
        <h1>Bienvenido, {user?.name?.split(' ')[0]} 👋</h1>
        <p>Aqui esta tu resumen de salud y documentacion medica</p>
      </div>

      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.15)' }}>
            <Calendar size={22} color="var(--accent-light)" />
          </div>
          <div className="stat-info">
            <div className="value">{proximos.length}</div>
            <div className="label">Turnos proximos</div>
            <div className="change up">En agenda</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>
            <FileText size={22} color="var(--success)" />
          </div>
          <div className="stat-info">
            <div className="value">{misRecetas.length}</div>
            <div className="label">Recetas activas</div>
            <div className="change" style={{ color: 'var(--text-secondary)' }}>
              Disponibles en historial
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(239,68,68,0.15)' }}>
            <Heart size={22} color="var(--danger)" />
          </div>
          <div className="stat-info">
            <div className="value">
              {vitales.systolic}/{vitales.diastolic}
            </div>
            <div className="label">Presion arterial</div>
            <div className="change up">--</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.15)' }}>
            <FolderHeart size={22} color="var(--warning)" />
          </div>
          <div className="stat-info">
            <div className="value">{misEvoluciones.length}</div>
            <div className="label">Evoluciones clinicas</div>
            <div className="change up">En tu ficha medica</div>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ gap: 24 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Proximo turno</h2>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/paciente/turnos')}>
              Ver todos
            </button>
          </div>

          {proximoTurno ? (
            <div style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-light))', borderRadius: 12, padding: 20, color: 'white' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <Clock size={16} />
                <span style={{ fontSize: 14 }}>
                  {proximoTurno.date} · {proximoTurno.time} hs
                </span>
              </div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{proximoTurno.doctorName}</div>
              <div style={{ fontSize: 13, opacity: 0.85 }}>
                {proximoTurno.specialty} · {proximoTurno.type}
              </div>
              <div style={{ marginTop: 12, fontSize: 13, opacity: 0.75 }}>
                Motivo: {proximoTurno.reason}
              </div>
              <div style={{ marginTop: 16, display: 'flex', gap: 10 }}>
                {proximoTurno.type === 'Videollamada' ? (
                  <button 
                    className="btn btn-sm" 
                    style={{ background: 'white', color: 'var(--accent)', fontWeight: 700 }} 
                    onClick={() => window.open(`https://meet.jit.si/Excelsius_Consulta_${proximoTurno.id}`, '_blank')}
                  >
                    ▶ Unirse a la Consulta Virtual
                  </button>
                ) : (
                  <button className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 600 }}>
                    Asistir a la Clínica
                  </button>
                )}
                <button className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }} onClick={() => navigate('/paciente/mensajes')}>
                  Enviar Mensaje
                </button>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-secondary)' }}>
              <Calendar size={40} style={{ marginBottom: 12, opacity: 0.4, display: 'block', margin: '0 auto 12px' }} />
              <p>No tienes turnos proximos</p>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => navigate('/paciente/turnos')}>
                Solicitar turno
              </button>
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Evolucion de salud</h2>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Signos vitales</span>
          </div>

          {hasVitalSigns ? (
            <>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 100, marginBottom: 8 }}>
                {mockVitalSigns.map((vitalSign, index) => (
                  <div key={index} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, height: '100%', justifyContent: 'flex-end' }}>
                    <div
                      style={{
                        width: '100%',
                        background: `hsl(${240 - (vitalSign.systolic - 110) * 2}, 80%, 65%)`,
                        borderRadius: '4px 4px 0 0',
                        height: `${(vitalSign.systolic / maxSys) * 90}%`,
                        transition: 'height 0.5s ease',
                        minHeight: 8,
                      }}
                    />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {mockVitalSigns.map((vitalSign, index) => (
                  <div key={index} style={{ flex: 1, textAlign: 'center', fontSize: 10, color: 'var(--text-muted)' }}>
                    {vitalSign.date.replace(' May', '/5')}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--text-secondary)' }}>
              <Activity size={32} style={{ marginBottom: 12, opacity: 0.3 }} />
              <p style={{ fontSize: 13 }}>No hay registros de signos vitales aun.</p>
            </div>
          )}

          <div style={{ display: 'flex', gap: 16, marginTop: 16 }}>
            <div style={{ flex: 1, background: 'var(--bg-hover)', borderRadius: 10, padding: '10px 14px' }}>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Actual</div>
              <div style={{ fontWeight: 700, marginTop: 4 }}>
                {vitales.systolic}/{vitales.diastolic}{' '}
                <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>mmHg</span>
              </div>
            </div>
            <div style={{ flex: 1, background: 'var(--bg-hover)', borderRadius: 10, padding: '10px 14px' }}>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Frecuencia cardiaca</div>
              <div style={{ fontWeight: 700, marginTop: 4 }}>
                {vitales.heartRate}{' '}
                <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>lpm</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Recetas activas</h2>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/paciente/recetas')}>
              Ver todas
            </button>
          </div>

          {misRecetas.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>
              No tienes recetas activas en este momento.
            </p>
          ) : (
            misRecetas.slice(0, 3).map((prescription) => (
              <div key={prescription.id} style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ width: 40, height: 40, background: 'rgba(99,102,241,0.15)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <FileText size={18} color="var(--accent-light)" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{prescription.summary}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                    {prescription.items.length} item(s) · {prescription.doctorName}
                  </div>
                </div>
                <span className="status status-active">Activa</span>
              </div>
            ))
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Mi ficha medica</h2>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/paciente/ficha')}>
              Abrir archivo
            </button>
          </div>
          <div style={{ background: 'var(--bg-hover)', borderRadius: 14, padding: 18 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Historial compartido entre profesionales</div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>
              Tus evoluciones, antecedentes y recetas quedan reunidos en una ficha unica para que cualquier medico del panel pueda consultar tu informacion clinica.
            </p>
          </div>

          <div style={{ marginTop: 16 }}>
            {doctors.slice(0, 3).map((doctor) => (
              <div key={doctor.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ width: 40, height: 40, background: doctor.color || 'linear-gradient(135deg, var(--accent), var(--accent-light))', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: 13, flexShrink: 0 }}>
                  {doctor.initials}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{doctor.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--accent-light)' }}>{doctor.specialty}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 24, background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(129,140,248,0.05))', borderColor: 'rgba(99,102,241,0.3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <AlertCircle size={20} color="var(--accent-light)" />
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Receta electronica y ficha medica</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
              Clínica Excelsius ya guarda tu historial y permite PDF, QR y WhatsApp. Para validez legal nacional interoperable se necesita una plataforma homologada de receta electronica.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
