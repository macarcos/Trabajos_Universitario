import { useState } from 'react';
import axios from 'axios';

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [edad, setEdad] = useState('');
  
  const [mensaje, setMensaje] = useState('');
  const [tipoMensaje, setTipoMensaje] = useState('success'); 
  const [token, setToken] = useState('');

  const API_URL = 'https://proyecto-unidad4.onrender.com/api'; // <-- PON ESTO

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/usuarios`, { 
        nombre, 
        email, 
        password, 
        edad: edad ? Number(edad) : undefined 
      });
      setTipoMensaje('success');
      setMensaje(`¡Usuario ${res.data.usuario.nombre} creado con éxito!`);
      setNombre('');
      setEdad('');
      setIsLogin(true);
    } catch (error) {
      setTipoMensaje('error');
      setMensaje(error.response?.data?.mensaje || 'Error al registrar el usuario');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/auth/login`, { email, password });
      setToken(res.data.token);
      setTipoMensaje('success');
      setMensaje('¡Inicio de sesión correcto! Token JWT guardado.');
    } catch (error) {
      setTipoMensaje('error');
      setMensaje(error.response?.data?.mensaje || 'Credenciales incorrectas');
    }
  };

  const loginConGoogle = () => {
    window.location.href = `${API_URL}/oauth/google`;
  };

  // Paleta de estilos CSS modernos
  const styles = {
    wrapper: {
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
      padding: '20px',
    },
    card: {
      background: 'rgba(255, 255, 255, 0.03)',
      backdropFilter: 'blur(16px)',
      webkitBackdropFilter: 'blur(16px)',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      borderRadius: '24px',
      padding: '40px 32px',
      width: '100%',
      maxWidth: '440px',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
    },
    title: {
      color: '#ffffff',
      textAlign: 'center',
      fontSize: '24px',
      fontWeight: '700',
      marginBottom: '8px',
      letterSpacing: '-0.5px',
    },
    subtitle: {
      color: '#94a3b8',
      textAlign: 'center',
      fontSize: '14px',
      marginBottom: '32px',
    },
    tabs: {
      display: 'flex',
      background: 'rgba(255, 255, 255, 0.05)',
      borderRadius: '12px',
      padding: '4px',
      marginBottom: '28px',
    },
    tabBtn: (active) => ({
      flex: 1,
      padding: '10px',
      border: 'none',
      borderRadius: '8px',
      background: active ? '#4f46e5' : 'transparent',
      color: active ? '#ffffff' : '#94a3b8',
      fontWeight: '600',
      fontSize: '14px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    }),
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
    },
    inputGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
    },
    label: {
      color: '#cbd5e1',
      fontSize: '13px',
      fontWeight: '500',
    },
    input: {
      background: 'rgba(255, 255, 255, 0.05)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '10px',
      padding: '12px 16px',
      color: '#ffffff',
      fontSize: '14px',
      outline: 'none',
      transition: 'border-color 0.2s',
    },
    submitBtn: (isLoginTab) => ({
      background: isLoginTab ? '#4f46e5' : '#10b981',
      color: '#ffffff',
      border: 'none',
      borderRadius: '10px',
      padding: '14px',
      fontSize: '15px',
      fontWeight: '600',
      cursor: 'pointer',
      marginTop: '10px',
      transition: 'opacity 0.2s',
    }),
    dividerContainer: {
      display: 'flex',
      alignItems: 'center',
      margin: '28px 0',
    },
    dividerLine: {
      flex: 1,
      height: '1px',
      background: 'rgba(255, 255, 255, 0.1)',
    },
    dividerText: {
      color: '#64748b',
      padding: '0 12px',
      fontSize: '12px',
      textTransform: 'uppercase',
      letterSpacing: '1px',
    },
    googleBtn: {
      width: '100%',
      background: '#ffffff',
      color: '#1e293b',
      border: 'none',
      borderRadius: '10px',
      padding: '12px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: '10px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    },
    alert: (type) => ({
      padding: '12px 16px',
      borderRadius: '10px',
      fontSize: '14px',
      fontWeight: '500',
      marginBottom: '24px',
      textAlign: 'center',
      background: type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
      color: type === 'success' ? '#34d399' : '#f87171',
      border: type === 'success' ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(239, 68, 68, 0.2)',
    })
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={styles.title}>Proyecto Unidad 4</h2>
        <p style={styles.subtitle}>Gestión de Seguridad y Autenticación</p>
        
        {/* Alertas dinámicas */}
        {mensaje && (
          <div style={styles.alert(tipoMensaje)}>
            {mensaje}
          </div>
        )}

        {/* Control de pestañas */}
        <div style={styles.tabs}>
          <button 
            onClick={() => { setIsLogin(true); setMensaje(''); }}
            style={styles.tabBtn(isLogin)}
          >
            Iniciar Sesión
          </button>
          <button 
            onClick={() => { setIsLogin(false); setMensaje(''); }}
            style={styles.tabBtn(!isLogin)}
          >
            Registrarse
          </button>
        </div>

        {/* Formularios reactivos */}
        {isLogin ? (
          <form onSubmit={handleLogin} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Correo Electrónico</label>
              <input 
                type="email" placeholder="ejemplo@correo.com" value={email} 
                onChange={(e) => setEmail(e.target.value)} required style={styles.input}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Contraseña</label>
              <input 
                type="password" placeholder="••••••••" value={password} 
                onChange={(e) => setPassword(e.target.value)} required style={styles.input}
              />
            </div>
            <button type="submit" style={styles.submitBtn(true)}>
              Ingresar al Sistema
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Nombre Completo</label>
              <input 
                type="text" placeholder="Marcos Salazar" value={nombre} 
                onChange={(e) => setNombre(e.target.value)} required style={styles.input}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Correo Electrónico</label>
              <input 
                type="email" placeholder="tuemail@unemi.edu.ec" value={email} 
                onChange={(e) => setEmail(e.target.value)} required style={styles.input}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Contraseña</label>
              <input 
                type="password" placeholder="Mínimo 6 caracteres" value={password} 
                onChange={(e) => setPassword(e.target.value)} required style={styles.input}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Edad (Opcional)</label>
              <input 
                type="number" placeholder="24" value={edad} 
                onChange={(e) => setEdad(e.target.value)} style={styles.input}
              />
            </div>
            <button type="submit" style={styles.submitBtn(false)}>
              Crear Cuenta
            </button>
          </form>
        )}

        {/* Divisor estético */}
        <div style={styles.dividerContainer}>
          <div style={styles.dividerLine}></div>
          <span style={styles.dividerText}>o conecta con</span>
          <div style={styles.dividerLine}></div>
        </div>

        {/* Botón premium de Google */}
        <button onClick={loginConGoogle} style={styles.googleBtn}>
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.61c-.29 1.53-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-8.58z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.11 0-5.74-2.11-6.68-4.96H1.21v3.15C3.18 21.88 7.31 24 12 24z"/>
            <path fill="#FBBC05" d="M5.32 14.24A7.16 7.16 0 0 1 5 12c0-.79.13-1.57.32-2.34V6.51H1.21A11.94 11.94 0 0 0 0 12c0 1.92.45 3.79 1.21 5.49l4.11-3.25z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.18 2.12 1.21 5.49l4.11 3.25c.94-2.85 3.57-4.99 6.68-4.99z"/>
          </svg>
          Continuar con Google
        </button>
      </div>
    </div>
  );
}

export default App;
