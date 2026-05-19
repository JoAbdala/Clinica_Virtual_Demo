function pad(value) {
  return String(value).padStart(2, '0');
}

export function formatHumanDateTime(isoDate) {
  const date = new Date(isoDate);
  return {
    date: `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  };
}

export function createInternalValidationCode() {
  const now = new Date();
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `MX-${stamp}-${random}`;
}

export function buildPrescriptionRecord({
  draft,
  patient,
  doctor,
  clinicName = 'Excelsius Salud',
}) {
  const issuedAt = new Date().toISOString();
  const validationCode = createInternalValidationCode();
  const verificationUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/#/receta/${validationCode}`
      : `https://excelsius.local/receta/${validationCode}`;

  return {
    ...draft,
    id: Date.now(),
    patientId: Number(draft.patientId),
    patientName: patient?.name ?? 'Paciente',
    patientDni: patient?.dni ?? 'Sin DNI',
    patientInsurance: patient?.insurance ?? 'Particular',
    patientAge: patient?.age ?? 'N/D',
    patientPhone: patient?.phone ?? '',
    doctorId: doctor?.id ?? 0,
    doctorName: doctor?.name ?? 'Profesional',
    doctorLicense: doctor?.license ?? 'Matricula no informada',
    doctorSpecialty: doctor?.specialty ?? 'Profesional de la salud',
    doctorPhone: doctor?.phone ?? '',
    doctorEmail: doctor?.email ?? '',
    clinicName,
    issuedAt,
    validationCode,
    verificationUrl,
    qrPayload: verificationUrl,
    integrationMode: 'local-ready-for-renapdis',
    integrationLabel: 'Listo para integracion con plataforma aprobada',
    legalStatus: 'visualizacion-interna',
    signatureLabel: `${doctor?.name ?? 'Profesional'} - ${doctor?.license ?? 'Matricula'}`,
    items: draft.items.map((item, index) => ({
      id: index + 1,
      medication: item.medication.trim(),
      presentation: item.presentation.trim(),
      quantity: item.quantity.trim(),
      dosage: item.dosage.trim(),
      frequency: item.frequency.trim(),
      duration: item.duration.trim(),
      instructions: item.instructions.trim(),
    })),
    summary:
      draft.items.length === 1
        ? draft.items[0].medication.trim()
        : `${draft.items[0].medication.trim()} + ${draft.items.length - 1} item(s)`,
    status: draft.status ?? 'activa',
  };
}

export async function generatePrescriptionQrDataUrl(prescription) {
  const { default: QRCode } = await import('qrcode');

  return QRCode.toDataURL(prescription.qrPayload, {
    margin: 1,
    width: 180,
    color: {
      dark: '#0f172a',
      light: '#ffffff',
    },
  });
}

export function buildPrescriptionWhatsappMessage(prescription) {
  const issue = formatHumanDateTime(prescription.issuedAt);
  const medications = prescription.items
    .map(
      (item, index) =>
        `${index + 1}. ${item.medication} ${item.presentation ? `(${item.presentation})` : ''} - ${item.dosage}, ${item.frequency}, ${item.duration}`,
    )
    .join('\n');

  return [
    `Hola ${prescription.patientName}, te comparto tu receta electronica desde ${prescription.clinicName}.`,
    `Fecha: ${issue.date} ${issue.time} hs`,
    `Profesional: ${prescription.doctorName} - ${prescription.doctorLicense}`,
    `Codigo de validacion: ${prescription.validationCode}`,
    '',
    'Medicacion prescripta:',
    medications,
    '',
    `Indicaciones generales: ${prescription.generalInstructions || 'Sin indicaciones generales'}`,
    `Verificacion: ${prescription.verificationUrl}`,
  ].join('\n');
}

export async function downloadPrescriptionPdf(prescription) {
  const [{ jsPDF }] = await Promise.all([import('jspdf')]);
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });
  const qrImage = await generatePrescriptionQrDataUrl(prescription);
  const issue = formatHumanDateTime(prescription.issuedAt);

  const getLogoDataUrl = async () => {
    try {
      const res = await fetch('/logo.png');
      const blob = await res.blob();
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      });
    } catch (e) {
      return null;
    }
  };

  const logoDataUrl = await getLogoDataUrl();

  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 40;
  let cursorY = 52;

  pdf.setFillColor(17, 24, 39);
  pdf.roundedRect(margin, cursorY, pageWidth - margin * 2, 92, 18, 18, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(22);

  const textStartX = logoDataUrl ? margin + 85 : margin + 22;

  if (logoDataUrl) {
    pdf.addImage(logoDataUrl, 'PNG', margin + 16, cursorY + 16, 60, 60);
  }

  // Forzamos "Excelsius Salud" independientemente de lo que se haya guardado históricamente
  pdf.text('Excelsius Salud', textStartX, cursorY + 34);
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Receta electronica ambulatoria', textStartX, cursorY + 56);
  pdf.text(`Validacion: ${prescription.validationCode}`, textStartX, cursorY + 76);
  pdf.addImage(qrImage, 'PNG', pageWidth - margin - 86, cursorY + 10, 72, 72);

  cursorY += 118;

  const drawSectionTitle = (title) => {
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(12);
    pdf.text(title.toUpperCase(), margin, cursorY);
    cursorY += 10;
    pdf.setDrawColor(203, 213, 225);
    pdf.line(margin, cursorY, pageWidth - margin, cursorY);
    cursorY += 18;
  };

  const drawLabelValue = (label, value, x, y) => {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.setTextColor(71, 85, 105);
    pdf.text(label, x, y);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(15, 23, 42);
    pdf.text(String(value), x, y + 15);
  };

  drawSectionTitle('Datos de emision');
  drawLabelValue('Fecha', issue.date, margin, cursorY);
  drawLabelValue('Hora', `${issue.time} hs`, margin + 150, cursorY);
  drawLabelValue('Estado', 'Documento interno listo para integracion oficial', margin + 280, cursorY);
  cursorY += 42;

  drawSectionTitle('Datos del profesional');
  drawLabelValue('Profesional', prescription.doctorName, margin, cursorY);
  drawLabelValue('Especialidad', prescription.doctorSpecialty, margin + 230, cursorY);
  cursorY += 42;
  drawLabelValue('Matricula', prescription.doctorLicense, margin, cursorY);
  drawLabelValue('Contacto', prescription.doctorPhone || prescription.doctorEmail || 'Sin dato', margin + 230, cursorY);
  cursorY += 42;

  drawSectionTitle('Datos del paciente');
  drawLabelValue('Paciente', prescription.patientName, margin, cursorY);
  drawLabelValue('DNI', prescription.patientDni, margin + 230, cursorY);
  cursorY += 42;
  drawLabelValue('Cobertura', prescription.patientInsurance, margin, cursorY);
  drawLabelValue('Edad', prescription.patientAge, margin + 230, cursorY);
  cursorY += 42;

  drawSectionTitle('Medicacion prescripta');
  const tableX = margin;
  const tableWidth = pageWidth - margin * 2;
  const columns = [150, 95, 85, 90, 90, 65];
  const headers = ['Medicamento', 'Presentacion', 'Dosis', 'Frecuencia', 'Duracion', 'Cant.'];

  pdf.setFillColor(241, 245, 249);
  pdf.roundedRect(tableX, cursorY, tableWidth, 26, 8, 8, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.setTextColor(15, 23, 42);

  let colX = tableX + 10;
  headers.forEach((header, index) => {
    pdf.text(header, colX, cursorY + 17);
    colX += columns[index];
  });

  cursorY += 34;

  pdf.setFont('helvetica', 'normal');
  prescription.items.forEach((item) => {
    const rowHeight = 40;
    pdf.setDrawColor(226, 232, 240);
    pdf.roundedRect(tableX, cursorY - 4, tableWidth, rowHeight, 8, 8);
    const values = [
      item.medication,
      item.presentation || '-',
      item.dosage,
      item.frequency,
      item.duration,
      item.quantity || '-',
    ];
    let valueX = tableX + 10;
    values.forEach((value, index) => {
      const wrapped = pdf.splitTextToSize(String(value), columns[index] - 12);
      pdf.text(wrapped, valueX, cursorY + 10);
      valueX += columns[index];
    });
    cursorY += rowHeight + 8;
  });

  drawSectionTitle('Indicaciones');
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(15, 23, 42);
  const instructions = pdf.splitTextToSize(
    prescription.generalInstructions || 'Sin indicaciones generales adicionales.',
    pageWidth - margin * 2,
  );
  pdf.text(instructions, margin, cursorY);
  cursorY += instructions.length * 14 + 18;

  drawSectionTitle('Firma profesional');
  pdf.setDrawColor(148, 163, 184);
  pdf.line(margin, cursorY + 28, margin + 250, cursorY + 28);
  pdf.setFont('helvetica', 'bold');
  pdf.text(prescription.doctorName, margin, cursorY + 48);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`${prescription.doctorLicense} · Firma electronica registrada en Excelsius Salud`, margin, cursorY + 64);
  pdf.text(`QR de verificacion`, pageWidth - margin - 92, cursorY + 18);
  pdf.addImage(qrImage, 'PNG', pageWidth - margin - 92, cursorY + 24, 72, 72);
  cursorY += 110;

  pdf.setFontSize(8);
  pdf.setTextColor(100, 116, 139);
  const disclaimer = pdf.splitTextToSize(
    'Documento generado por Excelsius Salud con formato profesional para visualizacion, PDF, historial y mensajeria. La validez legal nacional como receta electronica interoperable requiere emision y resguardo a traves de una plataforma aprobada por ReNaPDiS y repositorio homologado.',
    pageWidth - margin * 2,
  );
  pdf.text(disclaimer, margin, cursorY);

  pdf.save(`receta-${prescription.validationCode}.pdf`);
}
