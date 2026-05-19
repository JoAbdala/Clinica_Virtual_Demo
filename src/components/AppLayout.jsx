import { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  Activity, LayoutDashboard, Calendar, MessageSquare, FileText,
  Users, Bell, Sun, Moon, LogOut, Menu, X, Stethoscope, FolderHeart,
} from 'lucide-react';
import { mockNotifications } from '../data/mockData';

export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState(mockNotifications);
  const notifRef = useRef(null);

  const isDoctor = user?.role === 'doctor';
  const isAdmin = user?.role === 'admin';
  const unreadCount = notifications.filter((n) => !n.read).length;

  const patientLinks = [
    { to: '/paciente/panel',       icon: <LayoutDashboard size={18} />, label: 'Panel principal' },
    { to: '/paciente/ficha',       icon: <FolderHeart size={18} />,     label: 'Mi ficha medica' },
    { to: '/paciente/turnos',      icon: <Calendar size={18} />,        label: 'Mis turnos' },
    { to: '/paciente/mensajes',    icon: <MessageSquare size={18} />,   label: 'Mensajes' },
    { to: '/paciente/recetas',     icon: <FileText size={18} />,        label: 'Recetas' },
  ];
  const doctorLinks = [
    { to: '/doctor/panel',         icon: <LayoutDashboard size={18} />, label: 'Panel principal' },
    { to: '/doctor/pacientes',     icon: <Users size={18} />,           label: 'Mis pacientes' },
    { to: '/doctor/turnos',        icon: <Calendar size={18} />,        label: 'Turnos' },
    { to: '/doctor/mensajes',      icon: <MessageSquare size={18} />,   label: 'Mensajes' },
    { to: '/doctor/recetas',       icon: <FileText size={18} />,        label: 'Recetas' },
  ];
  const adminLinks = [
    { to: '/admin/medicos',        icon: <Stethoscope size={18} />,      label: 'Gestión Médicos' },
    { to: '/admin/pacientes',      icon: <Users size={18} />,            label: 'Gestión Pacientes' },
    { to: '/paciente/panel',       icon: <Activity size={18} />,         label: 'Vista Paciente (Demo)' },
  ];

  let links = patientLinks;
  if (isDoctor) links = doctorLinks;
  if (isAdmin) links = adminLinks;

  const getPortalLabel = () => {
    if (isAdmin) return 'Portal Administrador';
    return isDoctor ? 'Portal Médico' : 'Portal del Paciente';
  };

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };
  const markAllRead = () => setNotifications((n) => n.map((x) => ({ ...x, read: true })));

  const initials = user?.name?.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  const notifIconType = {
    turno:        <Calendar size={16} color="var(--accent-light)" />,
    mensaje:      <MessageSquare size={16} color="var(--success)" />,
    receta:       <FileText size={16} color="var(--warning)" />,
    recordatorio: <Bell size={16} color="var(--warning)" />,
  };
  const notifBgType = {
    turno:        'rgba(99,102,241,0.15)',
    mensaje:      'rgba(16,185,129,0.15)',
    receta:       'rgba(245,158,11,0.15)',
    recordatorio: 'rgba(245,158,11,0.15)',
  };

  return (
    <div className="app-layout">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 150 }}
        />
      )}

      {/* Barra lateral */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="logo-icon" style={{ background: 'transparent', width: 40, height: 40, flexShrink: 0 }}>
            <img src="/logo.png" alt="Excelsius" style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }} />
            <Activity size={20} color="var(--accent)" style={{ display: 'none' }} />
          </div>
          <div>
            <h2 style={{ letterSpacing: '1px', fontSize: '15px' }}>Clínica Excelsius</h2>
            <span>{getPortalLabel()}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-title">Navegación</div>
          <ul>
            {links.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  className={({ isActive }) => isActive ? 'active' : ''}
                  onClick={() => setSidebarOpen(false)}
                >
                  {l.icon}{l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar">{initials}</div>
            <div className="user-info">
              <div className="name">{user?.name}</div>
              <div className="role">
                {isAdmin ? 'Administrador' : (isDoctor ? 'Médico' : 'Paciente')}
              </div>
            </div>
            <button onClick={handleLogout} className="icon-btn" title="Cerrar sesión" style={{ width: 32, height: 32 }}>
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Contenido principal */}
      <div className="main-content">
        {/* Barra superior */}
        <header className="topbar">
          <button className="icon-btn hamburger" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="topbar-title">
            <span style={{ color: 'var(--text-secondary)', fontWeight: 400, fontSize: 14 }}>
              {isDoctor && <Stethoscope size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />}
              {getPortalLabel()}
            </span>
          </div>
          <div className="topbar-actions">
            <button className="icon-btn" onClick={toggleTheme} title={isDark ? 'Modo claro' : 'Modo oscuro'}>
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div style={{ position: 'relative' }} ref={notifRef}>
              <button className="icon-btn" onClick={() => setNotifOpen(!notifOpen)}>
                <Bell size={18} />
                {unreadCount > 0 && <span className="badge" />}
              </button>
              {notifOpen && (
                <div className="notif-dropdown">
                  <div className="notif-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>
                      Notificaciones{' '}
                      {unreadCount > 0 && (
                        <span style={{ background: 'var(--accent)', color: 'white', borderRadius: 20, padding: '1px 7px', fontSize: 11, marginLeft: 6 }}>
                          {unreadCount}
                        </span>
                      )}
                    </span>
                    <button onClick={markAllRead} style={{ background: 'none', border: 'none', color: 'var(--accent-light)', fontSize: 12, cursor: 'pointer' }}>
                      Marcar todo como leído
                    </button>
                  </div>
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`notif-item ${!n.read ? 'unread' : ''}`}
                      onClick={() => setNotifications((prev) => prev.map((x) => x.id === n.id ? { ...x, read: true } : x))}
                    >
                      <div className="notif-icon" style={{ background: notifBgType[n.type] || 'rgba(99,102,241,0.15)' }}>
                        {notifIconType[n.type] || <Bell size={16} color="var(--accent-light)" />}
                      </div>
                      <div>
                        <div className="notif-text">{n.message}</div>
                        <div className="notif-time">{n.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="page-content fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
