import { useEffect, useState } from 'react';
import { Download, MessageCircle, ShieldCheck, QrCode } from 'lucide-react';
import {
  buildPrescriptionWhatsappMessage,
  downloadPrescriptionPdf,
  formatHumanDateTime,
  generatePrescriptionQrDataUrl,
} from '../utils/prescriptions';

function getWhatsAppUrl(phone, message) {
  const normalizedPhone = (phone || '').replace(/\D/g, '');
  if (!normalizedPhone) {
    return null;
  }

  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}

export default function ElectronicPrescriptionCard({
  prescription,
  compact = false,
  showActions = true,
}) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const issue = formatHumanDateTime(prescription.issuedAt);
  const whatsappUrl = getWhatsAppUrl(
    prescription.patientPhone,
    buildPrescriptionWhatsappMessage(prescription),
  );

  useEffect(() => {
    let active = true;

    generatePrescriptionQrDataUrl(prescription).then((dataUrl) => {
      if (active) {
        setQrDataUrl(dataUrl);
      }
    });

    return () => {
      active = false;
    };
  }, [prescription]);

  return (
    <article className={`electronic-rx-card ${compact ? 'compact' : ''}`}>
      <header className="electronic-rx-header">
        <div>
          <div className="eyebrow">Receta electronica</div>
          <h3>{prescription.clinicName}</h3>
          <p>Modelo profesional listo para integracion oficial</p>
        </div>
        <div className="rx-meta-chip">
          <ShieldCheck size={16} />
          <span>{prescription.validationCode}</span>
        </div>
      </header>

      <div className="electronic-rx-grid">
        <section className="electronic-rx-block">
          <div className="section-title">Profesional</div>
          <div className="detail-row"><strong>{prescription.doctorName}</strong></div>
          <div className="detail-row">{prescription.doctorSpecialty}</div>
          <div className="detail-row">{prescription.doctorLicense}</div>
          <div className="detail-row">{prescription.doctorPhone || prescription.doctorEmail}</div>
        </section>

        <section className="electronic-rx-block">
          <div className="section-title">Paciente</div>
          <div className="detail-row"><strong>{prescription.patientName}</strong></div>
          <div className="detail-row">DNI: {prescription.patientDni}</div>
          <div className="detail-row">Cobertura: {prescription.patientInsurance}</div>
          <div className="detail-row">Edad: {prescription.patientAge}</div>
        </section>

        <section className="electronic-rx-block">
          <div className="section-title">Emision</div>
          <div className="detail-row">Fecha: {issue.date}</div>
          <div className="detail-row">Hora: {issue.time} hs</div>
          <div className="detail-row">Estado: {prescription.integrationLabel}</div>
          <div className="detail-row">
            Validacion: <span className="mono">{prescription.validationCode}</span>
          </div>
        </section>

        <section className="electronic-rx-block qr-block">
          <div className="section-title"><QrCode size={14} /> Verificacion</div>
          {qrDataUrl ? (
            <img src={qrDataUrl} alt={`QR ${prescription.validationCode}`} className="rx-qr" />
          ) : (
            <div className="rx-qr placeholder">Generando QR...</div>
          )}
        </section>
      </div>

      <section className="electronic-rx-meds">
        <div className="section-title">Medicacion prescripta</div>
        <div className="med-table">
          <div className="med-head">
            <span>Medicamento</span>
            <span>Presentacion</span>
            <span>Dosis</span>
            <span>Frecuencia</span>
            <span>Duracion</span>
            <span>Cantidad</span>
          </div>
          {prescription.items.map((item) => (
            <div key={item.id} className="med-row">
              <span>{item.medication}</span>
              <span>{item.presentation || '-'}</span>
              <span>{item.dosage}</span>
              <span>{item.frequency}</span>
              <span>{item.duration}</span>
              <span>{item.quantity || '-'}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="electronic-rx-footer">
        <div className="rx-footer-copy">
          <div className="section-title">Indicaciones generales</div>
          <p>{prescription.generalInstructions || 'Sin indicaciones generales adicionales.'}</p>
          <div className="signature-line">
            <span>{prescription.signatureLabel}</span>
            <small>Firma electronica registrada en Clínica Excelsius</small>
          </div>
        </div>

        {showActions && (
          <div className="rx-actions">
            <button className="btn btn-primary btn-sm" onClick={() => downloadPrescriptionPdf(prescription)}>
              <Download size={14} /> Descargar PDF
            </button>
            <a
              className={`btn btn-outline btn-sm ${!whatsappUrl ? 'disabled-link' : ''}`}
              href={whatsappUrl || undefined}
              target={whatsappUrl ? '_blank' : undefined}
              rel={whatsappUrl ? 'noopener noreferrer' : undefined}
              onClick={(event) => {
                if (!whatsappUrl) {
                  event.preventDefault();
                }
              }}
            >
              <MessageCircle size={14} /> Enviar por WhatsApp
            </a>
          </div>
        )}
      </section>

      <div className="rx-legal-note">
        Esta representacion permite visualizar, descargar y compartir la receta dentro de Clínica Excelsius.
        La emision oficial interoperable en Argentina requiere una plataforma aprobada por ReNaPDiS y
        un repositorio homologado.
      </div>
    </article>
  );
}
