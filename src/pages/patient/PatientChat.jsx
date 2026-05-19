import { useEffect, useMemo, useRef, useState } from 'react';
import { Send, Phone, Video, MoreVertical } from 'lucide-react';
import { useDoctors } from '../../context/DoctorContext';
import { useAuth } from '../../context/AuthContext';
import { usePatients } from '../../context/PatientContext';

function formatHora(isoDate) {
  return new Date(isoDate).toLocaleTimeString('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function PatientChat() {
  const { user } = useAuth();
  const { doctors } = useDoctors();
  const { chats, sendChatMessage, buildConversationKey } = usePatients();
  const [selectedDoctorId, setSelectedDoctorId] = useState(5);
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);

  const selectedDoctor =
    doctors.find((doctor) => doctor.id === selectedDoctorId) ?? doctors[0];
  const conversationKey = buildConversationKey(selectedDoctor?.id ?? 5, user?.id ?? 0);
  const messages = useMemo(() => chats[conversationKey] ?? [], [chats, conversationKey]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    const sentMessage = sendChatMessage({
      doctorId: selectedDoctor?.id ?? 5,
      patientId: user?.id,
      senderId: user?.id,
      senderName: user?.name ?? 'Paciente',
      message: input,
    });

    if (sentMessage) {
      setInput('');
    }
  };

  const onKey = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Mensajes</h1>
        <p>Comunicacion segura con tu equipo medico</p>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="chat-layout" style={{ height: 'calc(100vh - 220px)', minHeight: 480 }}>
          <div className="chat-sidebar" style={{ background: 'var(--bg-secondary)' }}>
            <div className="chat-sidebar-header">
              <div style={{ fontWeight: 700, fontSize: 15 }}>Conversaciones</div>
            </div>
            <div className="chat-list">
              {doctors.slice(0, 4).map((doctor) => {
                const key = buildConversationKey(doctor.id, user?.id ?? 0);
                const lastMessage = chats[key]?.[chats[key].length - 1];

                return (
                  <div
                    key={doctor.id}
                    className={`chat-item ${doctor.id === selectedDoctorId ? 'active' : ''}`}
                    onClick={() => setSelectedDoctorId(doctor.id)}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        background: doctor.color || 'var(--accent)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        color: 'white',
                        flexShrink: 0,
                        fontSize: 13,
                      }}
                    >
                      {doctor.initials}
                    </div>
                    <div className="chat-item-info">
                      <div className="chat-item-name">{doctor.name}</div>
                      <div className="chat-item-preview">
                        {lastMessage?.message || 'Disponible para consultas'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                      <div className="chat-item-time">
                        {lastMessage ? formatHora(lastMessage.timestamp) : 'Sin chat'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="chat-main">
            <div className="chat-header">
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: selectedDoctor?.color || 'var(--accent)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  color: 'white',
                  flexShrink: 0,
                  fontSize: 13,
                }}
              >
                {selectedDoctor?.initials}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{selectedDoctor?.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--success)' }}>
                  <div className="online-dot" />En linea
                </div>
              </div>
              <button className="icon-btn" title="Llamar">
                <Phone size={16} />
              </button>
              <button className="icon-btn" title="Videollamada">
                <Video size={16} />
              </button>
              <button className="icon-btn">
                <MoreVertical size={16} />
              </button>
            </div>

            <div className="chat-messages">
              {messages.length === 0 && (
                <div style={{ color: 'var(--text-secondary)', textAlign: 'center', marginTop: 32 }}>
                  Todavia no hay mensajes en esta conversacion.
                </div>
              )}

              {messages.map((message) => {
                const isMine = message.senderId === user?.id;

                return (
                  <div key={message.id} className={`message ${isMine ? 'sent' : 'received'}`}>
                    {!isMine && (
                      <div className="message-avatar" style={{ background: selectedDoctor?.color || 'var(--accent)' }}>
                        {selectedDoctor?.initials}
                      </div>
                    )}
                    <div className="message-body">
                      {!isMine && (
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>
                          {message.senderName}
                        </div>
                      )}
                      <div className="message-bubble">{message.message}</div>
                      <div className="message-time">{formatHora(message.timestamp)}</div>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            <div className="chat-input-area">
              <textarea
                className="chat-input"
                rows={1}
                placeholder="Escribi un mensaje..."
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={onKey}
              />
              <button className="btn btn-primary" onClick={sendMessage} style={{ borderRadius: 12, padding: '12px 16px', flexShrink: 0 }}>
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
