import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AUTH_TOKEN_KEY, SESSION_USER_KEY } from '../lib/authSession';
import { Lock, User, LogIn, GraduationCap, Briefcase, Shield, ArrowLeft, School, AlertCircle, Mail, KeyRound, CheckCircle2 } from 'lucide-react';

type LoginProps = {
  adminMode?: boolean;
};

export default function Login({ adminMode = false }: LoginProps) {
  // Estados para Login Normal
  const [paso, setPaso] = useState(() => (adminMode ? 2 : 1));
  const [rolSeleccionado, setRolSeleccionado] = useState<
    'Estudiante' | 'Docente' | 'Administrativo' | 'Admin' | 'Visitante' | null
  >(() => (adminMode ? 'Admin' : null));
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [mensajeExito, setMensajeExito] = useState('');
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  // Estados para Recuperación de Contraseña
  const [recuperarPaso, setRecuperarPaso] = useState(0); 
  const [cedulaRecup, setCedulaRecup] = useState('');
  const [usuarioRecup, setUsuarioRecup] = useState('');
  const [codigoRecup, setCodigoRecup] = useState('');
  const [nuevaPassRecup, setNuevaPassRecup] = useState('');
  const [repetirPassRecup, setRepetirPassRecup] = useState('');

  // ==========================================
  // FUNCIONES DE LOGIN NORMAL
  // ==========================================
  const handleSeleccionarRol = (rol: 'Estudiante' | 'Docente' | 'Administrativo' | 'Admin' | 'Visitante') => {
    if (rol === 'Visitante') {
      navigate('/solicitar-acceso');
    } else {
      setRolSeleccionado(rol);
      setPaso(2);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/login`, { usuario, password });

      if (!res.data.auth) {
        setError(res.data.message || 'Credenciales incorrectas.');
        setCargando(false);
        return;
      }

      const userData = res.data.user;

      if (!userData.tipo_persona) {
        setError('Error del servidor. Contacta soporte.');
        setCargando(false);
        return;
      }

      if (userData.tipo_persona !== rolSeleccionado) {
        setError(`❌ Este usuario es ${userData.tipo_persona}, pero seleccionaste ${rolSeleccionado}`);
        setCargando(false);
        return;
      }

      const userToStore = {
        ...userData,
        ...(res.data.token ? { token: res.data.token } : {}),
      };
      sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(userToStore));
      if (res.data.token) {
        sessionStorage.setItem(AUTH_TOKEN_KEY, res.data.token);
      }
      refreshUser();

      if (userData.needs_password_reset === true || userData.needs_password_reset === 1) {
        navigate('/cambiar-password');
      } else if (userData.tipo_persona === 'Admin') {
        navigate('/dashboard');
      } else if (['Estudiante', 'Docente', 'Administrativo'].includes(userData.tipo_persona)) {
        navigate('/ecampus');
      } else {
        setError('Rol de usuario no reconocido.');
      }

    } catch (err: any) {
      const mensajeError = err.response?.data?.message || err.response?.data?.error || err.message || 'Error de conexión';
      setError(mensajeError);
    } finally {
      setCargando(false);
    }
  };

  const volver = () => {
    if (adminMode) {
      navigate('/');
      return;
    }
    setPaso(1);
    setRolSeleccionado(null);
    setUsuario('');
    setPassword('');
    setError('');
  };

  // ==========================================
  // FUNCIONES DE RECUPERACIÓN DE CONTRASEÑA
  // ==========================================
  const iniciarRecuperacion = () => {
    setError('');
    setMensajeExito('');
    setCedulaRecup('');
    setUsuarioRecup('');
    setCodigoRecup('');
    setNuevaPassRecup('');
    setRepetirPassRecup('');
    setRecuperarPaso(1);
  };

  const cancelarRecuperacion = () => {
    setError('');
    setMensajeExito('');
    setRecuperarPaso(0);
  };

  const handleSolicitarCodigo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cedulaRecup || !usuarioRecup) {
      setError('Por favor ingresa tu cédula y usuario.');
      return;
    }
    setError('');
    setCargando(true);
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/api/recuperar-solicitar`, { cedula: cedulaRecup, usuario: usuarioRecup });
      setMensajeExito('Código enviado exitosamente a tu correo.');
      setRecuperarPaso(2);
      setTimeout(() => setMensajeExito(''), 4000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al solicitar el código');
    } finally {
      setCargando(false);
    }
  };

  const handleVerificarCodigo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codigoRecup) {
      setError('Por favor ingresa el código (PIN).');
      return;
    }
    setError('');
    setCargando(true);
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/api/recuperar-verificar`, { 
        cedula: cedulaRecup, 
        usuario: usuarioRecup, 
        codigo: codigoRecup 
      });
      setRecuperarPaso(3);
    } catch (err: any) {
      setError(err.response?.data?.error || 'El código es incorrecto o expiró.');
    } finally {
      setCargando(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevaPassRecup || !repetirPassRecup) {
      setError('Completa ambos campos de contraseña.');
      return;
    }
    if (nuevaPassRecup !== repetirPassRecup) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setError('');
    setCargando(true);
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/api/recuperar-reset`, { 
        cedula: cedulaRecup, 
        usuario: usuarioRecup, 
        codigo: codigoRecup,
        nueva_password: nuevaPassRecup
      });
      setMensajeExito('¡Tu contraseña ha sido cambiada exitosamente!');
      setTimeout(() => {
        cancelarRecuperacion(); // Vuelve al login normal
      }, 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al cambiar la contraseña.');
    } finally {
      setCargando(false);
    }
  };

  // ==========================================
  // COMPONENTES UI REUTILIZABLES
  // ==========================================
  const RoleCard = ({ 
    icon: Icon, title, desc, role, colorClass 
  }: { 
    icon: any, title: string, desc: string, role: any, colorClass: string 
  }) => (
    <div 
      onClick={() => handleSeleccionarRol(role)}
      className={`group bg-white border border-gray-100 rounded-xl p-4 cursor-pointer transition-all duration-300 hover:shadow-lg relative overflow-hidden transform hover:-translate-y-1 shadow-md`}
    >
      <div className={`absolute top-0 left-0 w-full h-1 ${colorClass} transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300`}></div>
      <div className="flex flex-col items-center text-center space-y-3">
        <div className={`p-3 rounded-full bg-gray-50 group-hover:bg-opacity-20 transition-colors ${colorClass.replace('bg-', 'text-')}`}>
          <Icon size={28} strokeWidth={1.5} />
        </div>
        <div>
          <h3 className="text-base font-bold text-gray-800 group-hover:text-blue-900">{title}</h3>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">{desc}</p>
        </div>
        <button className={`mt-2 px-4 py-1.5 rounded-full text-xs font-bold text-white opacity-0 group-hover:opacity-100 transform group-hover:translate-y-0 transition-all duration-300 ${colorClass}`}>
          Ingresar
        </button>
      </div>
    </div>
  );

  const AlertMessage = ({ msg, type }: { msg: string, type: 'error' | 'success' }) => {
    if (!msg) return null;
    const isError = type === 'error';
    return (
      <div className={`${isError ? 'bg-red-50 border-red-500 text-red-700' : 'bg-green-50 border-green-500 text-green-700'} border-l-4 p-3 rounded text-xs flex items-start gap-2 ${isError ? 'animate-shake' : 'animate-fade-in-up'}`}>
        {isError ? <AlertCircle size={16} className="flex-shrink-0 mt-0.5" /> : <CheckCircle2 size={16} className="flex-shrink-0 mt-0.5" />}
        <span>{msg}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-10"></div>
      <div className="absolute inset-0 bg-gradient-to-b from-blue-900/20 to-blue-900/70"></div>

      <div className="relative w-full max-w-5xl px-4 z-10">
        
        {/* ================================================== */}
        {/* FLUJO 1: LOGIN NORMAL */}
        {/* ================================================== */}
        {recuperarPaso === 0 && (
          <>
            {paso === 1 && (
              <div className="animate-fade-in-up">
                <div className="text-center mb-8">
                  <div className="inline-flex items-center gap-2 bg-white px-4 py-1.5 rounded-full shadow-md mb-3 border border-blue-100">
                    <School className="text-blue-900" size={24} />
                    {/* 🔥 CAMBIADO AQUÍ A AEGIS ID */}
                    <h1 className="text-xl font-extrabold text-blue-900 tracking-tight">AEGIS ID</h1>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold text-white mb-1">Selecciona tu Perfil</h2>
                  <p className="text-blue-200 text-sm">Elige tu rol para acceder a los servicios institucionales</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
                  <RoleCard icon={GraduationCap} title="Estudiante" desc="Acceso a matrícula, notas y control facial." role="Estudiante" colorClass="bg-blue-900" />
                  <RoleCard icon={Briefcase} title="Docente" desc="Gestión académica y control de asistencia." role="Docente" colorClass="bg-orange-500" />
                  <RoleCard icon={User} title="Administrativo" desc="Gestión interna y servicios al personal." role="Administrativo" colorClass="bg-emerald-600" />
                  <RoleCard icon={Shield} title="Visitante" desc="Solicitud de acceso temporal al campus." role="Visitante" colorClass="bg-gray-500" />
                </div>
                
                <div className="text-center mt-8">
                  {/* 🔥 CAMBIADO AQUÍ A AEGIS ID */}
                  <p className="text-blue-300 text-xs">© 2025 AEGIS ID</p>
                </div>
              </div>
            )}

            {paso === 2 && rolSeleccionado && (
              <div className="max-w-sm mx-auto animate-fade-in-up">
                <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100">
                  <div className="bg-gradient-to-r from-blue-900 to-blue-800 p-5 text-center relative">
                    <button onClick={volver} className="absolute top-3 left-3 text-white/80 hover:text-white hover:bg-white/20 p-1.5 rounded-full transition">
                      <ArrowLeft size={18} />
                    </button>
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg text-blue-900">
                      <Lock size={20} />
                    </div>
                    <h2 className="text-lg font-bold text-white">Iniciar Sesión</h2>
                    <p className="text-blue-100 text-xs mt-0.5 uppercase tracking-wider font-semibold">Perfil: {rolSeleccionado}</p>
                  </div>

                  <div className="p-6">
                    <form onSubmit={handleLogin} className="space-y-4">
                      <AlertMessage msg={error} type="error" />
                      <AlertMessage msg={mensajeExito} type="success" />

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-700 ml-1">Usuario</label>
                        <div className="relative group">
                          <User className="absolute left-3 top-2.5 text-gray-400 group-focus-within:text-orange-500 transition-colors" size={16} />
                          <input type="text" placeholder="Ingresa tu usuario" className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all text-sm" value={usuario} onChange={(e) => setUsuario(e.target.value)} required autoFocus />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-700 ml-1">Contraseña</label>
                        <div className="relative group">
                          <Lock className="absolute left-3 top-2.5 text-gray-400 group-focus-within:text-orange-500 transition-colors" size={16} />
                          <input type="password" placeholder="••••••••" className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all text-sm" value={password} onChange={(e) => setPassword(e.target.value)} required />
                        </div>
                      </div>

                      <button type="submit" disabled={cargando} className="w-full py-2.5 bg-gradient-to-r from-blue-900 to-blue-800 text-white rounded-lg font-bold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                        {cargando ? <span className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>Validando...</span> : <><LogIn size={18} /> Ingresar</>}
                      </button>
                    </form>
                  </div>
                  
                  <div className="bg-gray-50 p-3 text-center border-t border-gray-100">
                    <button onClick={iniciarRecuperacion} type="button" className="text-[11px] font-bold text-blue-600 hover:text-blue-800 hover:underline transition">
                      ¿Olvidaste tu contraseña? Recupérala aquí
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ================================================== */}
        {/* FLUJO 2: RECUPERACIÓN DE CONTRASEÑA */}
        {/* ================================================== */}
        {recuperarPaso > 0 && (
          <div className="max-w-sm mx-auto animate-fade-in-up">
            <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100">
              
              <div className="bg-gradient-to-r from-orange-600 to-orange-500 p-5 text-center relative">
                <button onClick={cancelarRecuperacion} className="absolute top-3 left-3 text-white/80 hover:text-white hover:bg-white/20 p-1.5 rounded-full transition">
                  <ArrowLeft size={18} />
                </button>
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg text-orange-600">
                  <KeyRound size={20} />
                </div>
                <h2 className="text-lg font-bold text-white">Recuperar Acceso</h2>
                <p className="text-orange-100 text-xs mt-0.5 font-medium">Restablecimiento Seguro</p>
              </div>

              <div className="p-6">
                <AlertMessage msg={error} type="error" />
                <AlertMessage msg={mensajeExito} type="success" />

                {/* PASO 1: SOLICITAR */}
                {recuperarPaso === 1 && (
                  <form onSubmit={handleSolicitarCodigo} className="space-y-4 mt-2">
                    <p className="text-xs text-gray-600 text-center mb-4">Ingresa tus datos para enviarte un PIN de seguridad a tu correo institucional.</p>
                    
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-gray-700 ml-1 uppercase">Cédula de Identidad</label>
                      <input type="text" className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-orange-500 text-sm" value={cedulaRecup} onChange={(e) => setCedulaRecup(e.target.value)} required autoFocus/>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-gray-700 ml-1 uppercase">Usuario Institucional</label>
                      <input type="text" className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-orange-500 text-sm" value={usuarioRecup} onChange={(e) => setUsuarioRecup(e.target.value)} required/>
                    </div>
                    
                    <button type="submit" disabled={cargando} className="w-full mt-2 py-2.5 bg-orange-500 text-white rounded-lg font-bold text-sm shadow-md hover:bg-orange-600 transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                      {cargando ? 'Procesando...' : <><Mail size={16} /> Enviar Código</>}
                    </button>
                  </form>
                )}

                {/* PASO 2: VERIFICAR PIN */}
                {recuperarPaso === 2 && (
                  <form onSubmit={handleVerificarCodigo} className="space-y-4 mt-2">
                    <p className="text-xs text-gray-600 text-center mb-4">Hemos enviado un código a tu correo. Por favor ingrésalo a continuación.</p>
                    
                    <div className="space-y-1.5 text-center">
                      <label className="text-[11px] font-bold text-gray-700 uppercase">Código de 6 dígitos</label>
                      <input type="text" maxLength={6} className="w-full text-center tracking-[0.5em] text-2xl font-bold py-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-orange-500" value={codigoRecup} onChange={(e) => setCodigoRecup(e.target.value.replace(/\D/g, ''))} required autoFocus/>
                    </div>
                    
                    <button type="submit" disabled={cargando || codigoRecup.length < 6} className="w-full mt-2 py-2.5 bg-orange-500 text-white rounded-lg font-bold text-sm shadow-md hover:bg-orange-600 transition-all disabled:opacity-50">
                      {cargando ? 'Verificando...' : 'Verificar PIN'}
                    </button>
                  </form>
                )}

                {/* PASO 3: NUEVA CONTRASEÑA */}
                {recuperarPaso === 3 && (
                  <form onSubmit={handleResetPassword} className="space-y-4 mt-2">
                    <p className="text-xs text-gray-600 text-center mb-4">¡PIN verificado! Crea tu nueva contraseña.</p>
                    
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-gray-700 ml-1 uppercase">Nueva Contraseña</label>
                      <input type="password" placeholder="••••••••" className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-orange-500 text-sm" value={nuevaPassRecup} onChange={(e) => setNuevaPassRecup(e.target.value)} required autoFocus/>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-gray-700 ml-1 uppercase">Repetir Contraseña</label>
                      <input type="password" placeholder="••••••••" className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-orange-500 text-sm" value={repetirPassRecup} onChange={(e) => setRepetirPassRecup(e.target.value)} required/>
                    </div>
                    
                    <button type="submit" disabled={cargando} className="w-full mt-2 py-2.5 bg-green-600 text-white rounded-lg font-bold text-sm shadow-md hover:bg-green-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                      {cargando ? 'Guardando...' : <><CheckCircle2 size={16} /> Guardar Contraseña</>}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}