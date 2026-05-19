import { useEffect, useRef, useState } from 'react';
import { Send, Phone, Video, MoreVertical } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePatients } from '../../context/PatientContext';

function formatHora(isoDate) {
  return new Date(isoDate).toLocaleTimeString('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function DoctorChat() {
  const { user } = useAuth();
  const { patients, chats, sendChatMessage, buildConversationKey } = usePatients();
  const [selectedPatientId, setSelectedPatientId] = useState(() => patients[0]?.id ?? null);
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);

  const selectedPatient =
    patients.find((patient) => patient.id === selectedPatientId) ?? patients[0] ?? null;
  const conversationKey = selectedPatient ? buildConversationKey(user?.id ?? 5, selectedPatient.id) : null;
  const messages = conversationKey ? chats[conversationKey] ?? [] : [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chats, conversationKey]);

  const sendMessage = () => {
    if (!selectedPatient) {
      return;
    }

    const sentMessage = sendChatMessage({
      doctorId: user?.id ?? 5,
      patientId: selectedPatient.id,
      senderId: user?.id ?? 5,
      senderName: user?.name ?? 'Profesional',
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
        <p>Comunicacion directa con tus pacientes</p>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="chat-layout" style={{ height: 'calc(100vh - 220px)', minHeight: 480 }}>
          <div className="chat-sidebar" style={{ background: 'var(--bg-secondary)' }}>
            <div className="chat-sidebar-header">
              <div style={{ fontWeight: 700, fontSize: 15 }}>Pacientes</div>
            </div>
            <div className="chat-list">
              {patients.map((patient) => {
                const key = buildConversationKey(user?.id ?? 5, patient.id);
                const lastMessage = chats[key]?.[chats[key].length - 1];

                return (
                  <div
                    key={patient.id}
                    className={`chat-item ${patient.id === selectedPatientId ? 'active' : ''}`}
                    onClick={() => setSelectedPatientId(patient.id)}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--accent), var(--accent-light))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        color: 'white',
                        flexShrink: 0,
                      }}
                    >
                      {patient.name.split(' ').map((word) => word[0]).join('')}
                    </div>
                    <div className="chat-item-info">
                      <div className="chat-item-name">{patient.name}</div>
                      <div className="chat-item-preview">
                        {lastMessage?.message || 'Sin mensajes nuevos'}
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
            {selectedPatient ? (
              <>
                <div className="chat-header">
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, var(--accent), var(--accent-light))',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      color: 'white',
                      flexShrink: 0,
                    }}
                  >
                    {selectedPatient.name.split(' ').map((word) => word[0]).join('').slice(0, 2)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{selectedPatient.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {selectedPatient.age} anos · {selectedPatient.bloodType} ·{' '}
                      {selectedPatient.conditions?.[0] || 'Sin condicion registrada'}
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
                          <div className="message-avatar">
                            {message.senderName?.split(' ').map((word) => word[0]).join('').slice(0, 2)}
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
              </>
            ) : (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                No hay pacientes disponibles para chatear.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
