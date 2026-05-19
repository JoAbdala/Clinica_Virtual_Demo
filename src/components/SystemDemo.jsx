import { useEffect, useState, useRef } from 'react';

export default function SystemDemo({ onComplete }) {
  const [cursorPos, setCursorPos] = useState({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const [isClicking, setIsClicking] = useState(false);
  const isRunning = useRef(true);

  // Helper para simular escritura en inputs de React
  const simulateTyping = async (element, text) => {
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set
      || Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set;
      
    for (let i = 0; i < text.length; i++) {
      if (!isRunning.current) return;
      if (nativeInputValueSetter) {
        nativeInputValueSetter.call(element, element.value + text[i]);
        element.dispatchEvent(new Event('input', { bubbles: true }));
      }
      await new Promise(r => setTimeout(r, 60)); // velocidad de tipeo
    }
  };

  // Helper para esperar
  const wait = (ms) => new Promise(r => setTimeout(r, ms));

  // Helper para mover el cursor
  const moveCursorTo = async (selector, offsetX = 0, offsetY = 0) => {
    if (!isRunning.current) return null;
    const el = document.querySelector(selector);
    if (!el) {
      console.warn(`Elemento no encontrado en demo: ${selector}`);
      return null;
    }
    const rect = el.getBoundingClientRect();
    // Movemos al centro del elemento + offset
    setCursorPos({
      x: rect.left + rect.width / 2 + offsetX,
      y: rect.top + rect.height / 2 + offsetY
    });
    await wait(800); // tiempo de viaje del cursor
    return el;
  };

  // Helper para hacer click
  const clickElement = async (el) => {
    if (!isRunning.current || !el) return;
    setIsClicking(true);
    await wait(200);
    el.click();
    setIsClicking(false);
    await wait(500);
  };

  useEffect(() => {
    let isActive = true;
    isRunning.current = true;

    const runDemo = async () => {
      await wait(1000);

      // Si por alguna razon estamos logueados, cerramos sesion primero
      if (window.location.pathname !== '/login') {
         let logoutBtn = await moveCursorTo('.sidebar-footer button');
         if (isActive && logoutBtn) await clickElement(logoutBtn);
         await wait(1000);
      }

      // --- 1. REGISTRO MEDICO ---
      if (!isActive) return;
      let el = await moveCursorTo('.login-tabs button:nth-child(2)'); 
      if (isActive) await clickElement(el);
      await wait(800);

      if (!isActive) return;
      // Seleccionar el boton correcto: el boton "Registrar Nuevo Médico" está después del form
      el = await moveCursorTo('.login-card form + div button.btn-outline'); 
      if (isActive && el) await clickElement(el);
      await wait(800);

      if (!isActive) return;
      el = await moveCursorTo('input[name="name"]');
      if (isActive && el) {
        await clickElement(el);
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        nativeSetter.call(el, '');
        el.dispatchEvent(new Event('input', { bubbles: true }));
        await simulateTyping(el, 'Dr. Roberto Automático');
      }

      if (!isActive) return;
      el = await moveCursorTo('input[name="email"]');
      if (isActive && el) {
        await clickElement(el);
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        nativeSetter.call(el, '');
        el.dispatchEvent(new Event('input', { bubbles: true }));
        await simulateTyping(el, 'roberto@clinica.com');
      }

      if (!isActive) return;
      el = await moveCursorTo('input[name="password"]');
      if (isActive && el) {
        await clickElement(el);
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        nativeSetter.call(el, '');
        el.dispatchEvent(new Event('input', { bubbles: true }));
        await simulateTyping(el, 'segura123');
      }

      if (!isActive) return;
      el = await moveCursorTo('select[name="specialty"]');
      if (isActive && el) {
        await clickElement(el);
        await wait(300);
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
        nativeSetter.call(el, 'Cardiologia');
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }

      if (!isActive) return;
      el = await moveCursorTo('input[name="license"]');
      if (isActive && el) {
        await clickElement(el);
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        nativeSetter.call(el, '');
        el.dispatchEvent(new Event('input', { bubbles: true }));
        await simulateTyping(el, 'MN-9999');
      }

      if (!isActive) return;
      el = await moveCursorTo('.modal-footer button.btn-primary');
      if (isActive && el) await clickElement(el);
      await wait(1500); 

      // --- 2. REGISTRO PACIENTE ---
      if (!isActive) return;
      el = await moveCursorTo('.login-tabs button:nth-child(1)');
      if (isActive && el) await clickElement(el);
      await wait(800);

      if (!isActive) return;
      el = await moveCursorTo('.login-card form + div button.btn-outline');
      if (isActive && el) await clickElement(el);
      await wait(800);

      const fillInput = async (name, value) => {
        if (!isActive) return;
        const inputEl = await moveCursorTo(`input[name="${name}"]`);
        if (isActive && inputEl) {
          await clickElement(inputEl);
          const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
          nativeSetter.call(inputEl, '');
          inputEl.dispatchEvent(new Event('input', { bubbles: true }));
          await simulateTyping(inputEl, value);
        }
      };

      await fillInput('name', 'Juan Perez (Demo)');
      await fillInput('email', 'juan@paciente.com');
      await fillInput('password', 'juan123');
      await fillInput('dni', '30123456');
      await fillInput('age', '35');
      await fillInput('phone', '1144445555');
      await fillInput('insurance', 'OSDE');
      await fillInput('address', 'Calle Falsa 123');
      await fillInput('reason', 'Consulta general');

      if (!isActive) return;
      el = await moveCursorTo('form button.btn-primary');
      if (isActive && el) await clickElement(el);
      await wait(2000);

      // --- 3. LOGIN MEDICO ---
      if (!isActive) return;
      el = await moveCursorTo('.login-tabs button:nth-child(2)');
      if (isActive && el) await clickElement(el);
      await wait(800);

      if (!isActive) return;
      el = await moveCursorTo('input[type="text"], input[type="email"]');
      if (isActive && el) {
        await clickElement(el);
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        nativeSetter.call(el, '');
        el.dispatchEvent(new Event('input', { bubbles: true }));
        await simulateTyping(el, 'roberto@clinica.com');
      }

      if (!isActive) return;
      el = await moveCursorTo('input[type="password"]');
      if (isActive && el) {
        await clickElement(el);
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        nativeSetter.call(el, '');
        el.dispatchEvent(new Event('input', { bubbles: true }));
        await simulateTyping(el, 'segura123');
      }

      if (!isActive) return;
      el = await moveCursorTo('button[type="submit"]');
      if (isActive && el) await clickElement(el);
      
      await wait(3000); // Esperar dashboard

      // --- 4. AGENDAR TURNO ---
      if (!isActive) return;
      el = await moveCursorTo('.sidebar-nav li:nth-child(3) a'); // Turnos
      if (isActive && el) await clickElement(el);
      await wait(2000);

      if (!isActive) return;
      el = await moveCursorTo('.page-header button.btn-primary'); // Agendar Turno
      if (isActive && el) await clickElement(el);
      await wait(1500);

      if (!isActive) return;
      el = await moveCursorTo('select[name="patientId"]');
      if (isActive && el) {
        await clickElement(el);
        await wait(300);
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
        const options = el.querySelectorAll('option');
        if (options.length > 1) {
          nativeSetter.call(el, options[options.length - 1].value); // Seleccionar el ultimo paciente
          el.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }

      if (!isActive) return;
      el = await moveCursorTo('input[name="date"]');
      if (isActive && el) {
        await clickElement(el);
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        nativeSetter.call(el, tomorrow.toISOString().split('T')[0]);
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
      
      if (!isActive) return;
      el = await moveCursorTo('.modal-footer button.btn-primary'); // Guardar turno
      if (isActive && el) await clickElement(el);
      await wait(2500);

      // --- 5. EMITIR RECETA Y PDF ---
      if (!isActive) return;
      el = await moveCursorTo('.sidebar-nav li:nth-child(5) a'); // Recetas
      if (isActive && el) await clickElement(el);
      await wait(2000);

      if (!isActive) return;
      el = await moveCursorTo('.page-header button.btn-primary'); // Emitir receta
      if (isActive && el) await clickElement(el);
      await wait(1500);

      if (!isActive) return;
      el = await moveCursorTo('select[name="patientId"]');
      if (isActive && el) {
        await clickElement(el);
        await wait(300);
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
        const options = el.querySelectorAll('option');
        if (options.length > 1) {
          nativeSetter.call(el, options[options.length - 1].value);
          el.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }

      if (!isActive) return;
      el = await moveCursorTo('textarea[name="summary"]');
      if (isActive && el) {
        await clickElement(el);
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
        nativeSetter.call(el, '');
        el.dispatchEvent(new Event('input', { bubbles: true }));
        await simulateTyping(el, 'Receta generada en demostracion automatica');
      }

      if (!isActive) return;
      el = await moveCursorTo('.modal-footer button.btn-primary'); // Guardar receta
      if (isActive && el) await clickElement(el);
      await wait(3000);

      // Descargar PDF
      if (!isActive) return;
      el = await moveCursorTo('.rx-actions button.btn-primary'); 
      if (isActive && el) await clickElement(el);
      await wait(4000);

      // --- 6. LOGOUT ---
      if (!isActive) return;
      el = await moveCursorTo('.sidebar-footer button'); 
      if (isActive && el) await clickElement(el);
      await wait(2000);
      
      if (isActive) {
        handleClose();
      }
    };

    runDemo();

    return () => {
      isActive = false;
      isRunning.current = false;
    };
  }, []);

  const handleClose = () => {
    isRunning.current = false;
    if (onComplete) onComplete();
  };

  return (
    <>
      <div style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99998,
        cursor: 'not-allowed'
      }} onClick={(e) => { e.stopPropagation(); e.preventDefault(); }} />

      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 99999,
        pointerEvents: 'none'
      }}>
        <div 
          style={{
            position: 'absolute',
            top: `${cursorPos.y}px`,
            left: `${cursorPos.x}px`,
            transition: 'top 0.8s cubic-bezier(0.25, 1, 0.5, 1), left 0.8s cubic-bezier(0.25, 1, 0.5, 1)',
            transform: `translate(-10px, -10px) scale(${isClicking ? 0.8 : 1})`,
            zIndex: 100000
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ filter: 'drop-shadow(2px 4px 6px rgba(0,0,0,0.4))' }}>
            <path d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86a.5.5 0 01.35-.15h6.44c.45 0 .67-.54.35-.85L6.35 3.21a.5.5 0 00-.85.35z" fill="white" stroke="black" strokeWidth="1.5" strokeLinejoin="round"/>
          </svg>
          {isClicking && (
            <div style={{
              position: 'absolute',
              top: 2,
              left: 2,
              width: 20,
              height: 20,
              borderRadius: '50%',
              background: 'rgba(99, 102, 241, 0.4)',
              animation: 'ripple 0.5s ease-out'
            }} />
          )}
        </div>

        {/* Boton secreto oculto en una esquina por si el usuario necesita abortar de emergencia */}
        <button 
          onClick={handleClose} 
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            pointerEvents: 'auto',
            background: 'rgba(255,0,0,0.5)',
            color: 'transparent',
            border: 'none',
            padding: 10,
            cursor: 'pointer',
          }}
          title="Abortar demo"
        >
          X
        </button>

        <style>{`
          @keyframes ripple {
            0% { transform: scale(0.5); opacity: 1; }
            100% { transform: scale(2.5); opacity: 0; }
          }
        `}</style>
      </div>
    </>
  );
}
