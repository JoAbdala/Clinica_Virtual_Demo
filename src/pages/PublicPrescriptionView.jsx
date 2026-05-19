import { useParams, Link } from 'react-router-dom';
import { usePatients } from '../context/PatientContext';
import ElectronicPrescriptionCard from '../components/ElectronicPrescriptionCard';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function PublicPrescriptionView() {
  const { code } = useParams();
  const { prescriptions } = usePatients();

  const prescription = prescriptions.find((p) => p.validationCode === code);

  if (!prescription) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', padding: 20 }}>
        <div className="card" style={{ maxWidth: 500, textAlign: 'center', padding: 40 }}>
          <ShieldAlert size={64} color="var(--danger)" style={{ margin: '0 auto 20px' }} />
          <h1 style={{ fontSize: 24, marginBottom: 12 }}>Receta no encontrada</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
            El código de validación <strong>{code}</strong> no corresponde a una receta electrónica válida o ha expirado.
          </p>
          <Link to="/" className="btn btn-primary" style={{ display: 'inline-flex' }}>
            <ArrowLeft size={18} /> Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', padding: '40px 20px' }}>
      <div style={{ maxWidth: 840, margin: '0 auto' }}>
        <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontWeight: 600 }}>
            <ArrowLeft size={18} /> Volver
          </Link>
          <div style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--success)', padding: '6px 12px', borderRadius: 20, fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, background: 'var(--success)', borderRadius: '50%' }}></span>
            Receta Verificada
          </div>
        </div>
        
        <ElectronicPrescriptionCard prescription={prescription} showActions={true} />
      </div>
    </div>
  );
}
