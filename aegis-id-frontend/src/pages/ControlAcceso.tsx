import { useState, useEffect, useRef } from 'react';
import Webcam from 'react-webcam';
import axios from 'axios';
import * as faceapi from '@vladmandic/face-api';
import jsQR from 'jsqr'; 
import { Camera, Clock, UserCheck, PlayCircle, StopCircle, Loader, CreditCard, CheckCircle, XCircle, Zap, Activity, ShieldBan, Users, QrCode } from 'lucide-react';

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

export default function ControlAcceso() {
  // ========== ESTADOS ==========
  const [camaraActiva, setCamaraActiva] = useState(false);
  const [modelosListos, setModelosListos] = useState(false);
  const [mensajeEstado, setMensajeEstado] = useState("Iniciando sistema...");
  
  // 🔥 MEJORA: Añadí un estado para saber QUÉ detectó (Rostro o QR)
  const [personaDetectada, setPersonaDetectada] = useState<{nombre: string, tipo: 'rostro' | 'qr'} | null>(null);
  
  const [confianza, setConfianza] = useState<number>(0);
  
  // RFID / QR
  const [codigoRFID, setCodigoRFID] = useState('');
  const [estadoRFID, setEstadoRFID] = useState<'esperando' | 'procesando' | 'exito' | 'error' | 'inactivo' | 'deshabilitado'>('esperando');
  const [mensajeRFID, setMensajeRFID] = useState('🔄 Esperando lectura...');
  const [personaRFID, setPersonaRFID] = useState<any>(null);
  const [arduinoConectado, setArduinoConectado] = useState(false);
  
  // DATOS
  const [accesos, setAccesos] = useState<any[]>([]);
  const [totalPersonas, setTotalPersonas] = useState(0);
  const [totalVisitantes, setTotalVisitantes] = useState(0);
  
  // REFS
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labeledDescriptors = useRef<faceapi.LabeledFaceDescriptors[]>([]);
  const ultimoRegistro = useRef<{ [key: string]: number }>({});
  const inputRFIDRef = useRef<HTMLInputElement>(null);
  const intervaloRevision = useRef<any>(null);
  const ultimoCodigoRFIDRef = useRef<string>('');
  const intervaloDeteccion = useRef<any>(null);
  
  const ultimoCodigoQR = useRef<string>('');
  const tiempoUltimoQR = useRef<number>(0);
  let timeoutLimpiezaQR: any = null; // Refugio para limpiar el cartel de QR

  // CACHÉ
  const cacheDescriptores = useRef<{[id: string]: Float32Array}>({});

  const horaEcuador = (fechaISO: string) => {
    if (!fechaISO) return "--:--";
    let fechaStr = fechaISO;
    if (fechaStr.includes('T') && fechaStr.includes('Z')) fechaStr = fechaStr.replace('Z', '');
    if (fechaStr.includes('T')) {
      const partes = fechaStr.split('T');
      const horaCompleta = partes[1].split('.')[0];
      const [hora, min, seg] = horaCompleta.split(':');
      let horaNum = parseInt(hora);
      const ampm = horaNum >= 12 ? 'p. m.' : 'a. m.';
      if (horaNum > 12) horaNum -= 12;
      if (horaNum === 0) horaNum = 12;
      return `${String(horaNum).padStart(2, '0')}:${min}:${seg} ${ampm}`;
    }
    return new Date(fechaISO).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  };

  useEffect(() => {
    if (inputRFIDRef.current) inputRFIDRef.current.focus();
  }, []);

  // ====================================
  // 🔥 SINCRONIZACIÓN DE ROSTROS EN VIVO
  // ====================================
  const actualizarRostrosPermitidos = async () => {
    try {
      const resVectores = await axios.get(`${API_URL}/vectores-faciales`).catch(() => ({ data: { personas: [] } }));
      const todosLosRegistros = resVectores.data.personas || [];
      
      const descriptoresFinales: faceapi.LabeledFaceDescriptors[] = [];
      let contPersonas = 0;
      let contVisitantes = 0;

      for (const p of todosLosRegistros) {
        const tipo = p.tipo_persona || 'Usuario';
        const esVisitante = tipo === 'Visitante';
        const nombre = `${p.primer_nombre} ${p.primer_apellido}`;
        const idCache = `${tipo}-${p.id}`;
        
        let accesoPermitido = false;

        if (esVisitante) {
            if (p.estado === 'Aprobado') {
                accesoPermitido = true;
                contVisitantes++;
            }
        } else {
            if (p.estado === 'Activo' && p.rostro_habilitado === 1) {
                accesoPermitido = true;
                contPersonas++; 
            }
        }

        if (!accesoPermitido) continue; 

        const label = `${tipo}|${p.id}|${nombre}`;

        if (cacheDescriptores.current[idCache]) {
            descriptoresFinales.push(new faceapi.LabeledFaceDescriptors(label, [cacheDescriptores.current[idCache]]));
            continue;
        }

        if (p.vector_facial && p.vector_facial.length > 100) { 
          try {
            const vector = new Float32Array(JSON.parse(p.vector_facial));
            if (vector.length === 128) {
                descriptoresFinales.push(new faceapi.LabeledFaceDescriptors(label, [vector]));
                cacheDescriptores.current[idCache] = vector; 
            }
          } catch (e) {} 
        }
        else if (p.foto_url) { 
          try {
            const imgElement = new Image();
            imgElement.crossOrigin = 'Anonymous'; 
            imgElement.src = p.foto_url;
            
            await new Promise((resolve, reject) => {
                imgElement.onload = resolve;
                imgElement.onerror = reject;
            });

            const detection = await faceapi.detectSingleFace(imgElement).withFaceLandmarks().withFaceDescriptor();
            
            if (detection) {
                descriptoresFinales.push(new faceapi.LabeledFaceDescriptors(label, [detection.descriptor]));
                cacheDescriptores.current[idCache] = detection.descriptor; 
            }
          } catch (e) {}
        }
      }
      
      setTotalPersonas(contPersonas);
      setTotalVisitantes(contVisitantes);
      labeledDescriptors.current = descriptoresFinales; 

    } catch (error) {}
  };

  useEffect(() => {
    const iniciarSistema = async () => {
      setMensajeEstado("⏳ Cargando IA...");
      const MODEL_URL = '/models';
      await faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL);
      await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
      await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
      
      setMensajeEstado("🔄 Sincronizando permisos...");
      await actualizarRostrosPermitidos();
      
      setModelosListos(true);
      setMensajeEstado(`✅ Sistema Activo`);
    };
    
    iniciarSistema();
    cargarAccesos();

    const intAccesos = setInterval(cargarAccesos, 2000); 
    const intRostros = setInterval(actualizarRostrosPermitidos, 5000); 

    return () => {
        clearInterval(intAccesos);
        clearInterval(intRostros);
    };
  }, []); 

  // ====================================
  // 🔥 LÓGICA RFID Y QR MANUAL
  // ====================================
  useEffect(() => {
    const monitorear = () => {
      if (estadoRFID !== 'esperando') return;
      if (typeof window !== 'undefined' && (window as any).obtenerUltimoDatoRFID) {
        const raw = (window as any).obtenerUltimoDatoRFID();
        if (!raw) return;
        const clean = raw.trim();
        if (clean.includes("Esperando") || clean.length < 4 || clean === ultimoCodigoRFIDRef.current) return;
        
        setArduinoConectado(true);
        const finalCode = clean.split(':').length === 2 ? clean.split(':')[1].trim() : clean;
        ultimoCodigoRFIDRef.current = raw; 
        setCodigoRFID(finalCode); 
        validarAccesoRFID(finalCode);
      }
    };
    intervaloRevision.current = setInterval(monitorear, 500);
    return () => clearInterval(intervaloRevision.current);
  }, [estadoRFID]); 

  const validarAccesoRFID = async (codigo: string) => {
    setEstadoRFID('procesando');
    setMensajeRFID('🔐 Verificando permisos...');

    try {
      const response = await fetch(`${API_URL}/acceso/validar-rfid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo })
      });
      const data = await response.json();

      if (data.success && data.persona) {
        setEstadoRFID('exito');
        setPersonaRFID(data.persona);
        setMensajeRFID(`✅ ${data.mensaje || 'ACCESO CONCEDIDO'}`); 
        
        // 🔥 Mostrar el nombre sobre la cámara por unos segundos si leyó QR
        setPersonaDetectada({ nombre: `${data.persona.primer_nombre} ${data.persona.primer_apellido}`, tipo: 'qr' });
        clearTimeout(timeoutLimpiezaQR);
        timeoutLimpiezaQR = setTimeout(() => {
            setPersonaDetectada(null);
        }, 3500);

        await cargarAccesos();
        setTimeout(resetRFID, 3000);

      } else {
        throw new Error(data.error || "No autorizado");
      }
    } catch (e: any) {
      setEstadoRFID('inactivo'); 
      setMensajeRFID(`⛔ ${e.message || 'ACCESO DENEGADO'}`);
      
      // Mostrar denegado sobre la cámara también
      setPersonaDetectada({ nombre: `No Autorizado`, tipo: 'qr' });
      clearTimeout(timeoutLimpiezaQR);
      timeoutLimpiezaQR = setTimeout(() => { setPersonaDetectada(null); }, 3500);

      setTimeout(resetRFID, 3500);
    }
  };

  const resetRFID = () => {
    setEstadoRFID('esperando');
    setPersonaRFID(null);
    setMensajeRFID('🔄 Esperando lectura...');
    setCodigoRFID('');
  };

  const cargarAccesos = async () => {
    try {
      const res = await axios.get(`${API_URL}/acceso/ultimos`);
      if (res.data.accesos) setAccesos(res.data.accesos);
    } catch (e) {}
  };

  // ====================================
  // 🔥 LECTURA DUAL: ROSTRO Y CÓDIGO QR BLINDADO
  // ====================================
  useEffect(() => {
    const detectar = async () => {
      if (!webcamRef.current?.video || !canvasRef.current) return;
      const video = webcamRef.current.video;
      if (video.readyState !== 4) return;

      try {
        const displaySize = { width: video.videoWidth, height: video.videoHeight };
        faceapi.matchDimensions(canvasRef.current, displaySize);
        const ctx = canvasRef.current.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, displaySize.width, displaySize.height);

        // MARCO GUÍA
        const boxSize = 250;
        const boxX = (displaySize.width - boxSize) / 2;
        const boxY = (displaySize.height - boxSize) / 2;
        
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 8]); 
        ctx.strokeRect(boxX, boxY, boxSize, boxSize);
        ctx.setLineDash([]); 
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Alinea tu rostro o QR aquí', displaySize.width / 2, boxY - 10);

        // ---------------------------------------------
        // 1. EXTRAER PÍXELES PARA LEER EL QR
        // ---------------------------------------------
        const canvasTemporal = document.createElement('canvas');
        canvasTemporal.width = displaySize.width;
        canvasTemporal.height = displaySize.height;
        const ctxTemp = canvasTemporal.getContext('2d', { willReadFrequently: true });
        
        if (ctxTemp) {
            ctxTemp.filter = 'grayscale(100%) contrast(150%) brightness(1.1)';
            ctxTemp.drawImage(video, 0, 0, canvasTemporal.width, canvasTemporal.height);
            const imageData = ctxTemp.getImageData(0, 0, canvasTemporal.width, canvasTemporal.height);
            
            const codigoDetectado = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: "attemptBoth",
            });

            if (codigoDetectado && codigoDetectado.data) {
                const ahora = Date.now();
                if (codigoDetectado.data !== ultimoCodigoQR.current || (ahora - tiempoUltimoQR.current > 4000)) {
                    ultimoCodigoQR.current = codigoDetectado.data;
                    tiempoUltimoQR.current = ahora;
                    
                    if (estadoRFID === 'esperando') {
                        setCodigoRFID(codigoDetectado.data);
                        validarAccesoRFID(codigoDetectado.data); 
                    }
                }
            }
        }

        // ---------------------------------------------
        // 2. DETECTAR ROSTRO (IA)
        // ---------------------------------------------
        const detection = await faceapi.detectSingleFace(video, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 })).withFaceLandmarks().withFaceDescriptor();

        if (detection && labeledDescriptors.current.length > 0) {
          const matcher = new faceapi.FaceMatcher(labeledDescriptors.current, 0.6);
          const match = matcher.findBestMatch(detection.descriptor);
          const faceBox = faceapi.resizeResults(detection, displaySize).detection.box;

          if (match.label !== 'unknown') {
            const [tipo, id, nombre] = match.label.split('|');
            const conf = Math.round((1 - match.distance) * 100);
            
            // Setear el nombre solo si no hay un QR procesándose
            if(estadoRFID === 'esperando') {
              setPersonaDetectada({nombre, tipo: 'rostro'});
              setConfianza(conf);
            }
            
            ctx.strokeStyle = '#10b981'; ctx.lineWidth = 4; ctx.strokeRect(faceBox.x, faceBox.y, faceBox.width, faceBox.height);
            ctx.fillStyle = '#10b981'; ctx.fillText(`${nombre} (${conf}%)`, faceBox.x, faceBox.y - 10);

            const key = `${tipo}-${id}`;
            const now = Date.now();
            if (now - (ultimoRegistro.current[key] || 0) > 5000) {
                registrarAccesoFacial(id, tipo, conf, nombre);
                ultimoRegistro.current[key] = now;
            }

          } else {
            // 🔥 SI HAY CARA PERO NO ES CONOCIDA
            if(estadoRFID === 'esperando') setPersonaDetectada(null); 
            ctx.strokeStyle = '#ef4444'; ctx.strokeRect(faceBox.x, faceBox.y, faceBox.width, faceBox.height);
          }
        } else if (detection) {
            // 🔥 SI HAY CARA PERO LA BASE ESTÁ VACÍA O ESTÁ DESHABILITADO
            const faceBox = faceapi.resizeResults(detection, displaySize).detection.box;
            if(estadoRFID === 'esperando') setPersonaDetectada(null); 
            ctx.strokeStyle = '#ef4444'; ctx.strokeRect(faceBox.x, faceBox.y, faceBox.width, faceBox.height);
            ctx.fillStyle = '#ef4444'; ctx.fillText(`No Autorizado / Deshabilitado`, faceBox.x, faceBox.y - 10);
        } else {
            // 🔥 SI NO HAY NINGUNA CARA EN PANTALLA Y TAMPOCO SE ACABA DE LEER UN QR
            if(estadoRFID === 'esperando' && personaDetectada?.tipo === 'rostro') {
                setPersonaDetectada(null);
            }
        }
      } catch (err) {}
    };

    if (camaraActiva && modelosListos) {
      clearInterval(intervaloDeteccion.current);
      intervaloDeteccion.current = setInterval(detectar, 500);
    } else {
      clearInterval(intervaloDeteccion.current);
    }
    return () => clearInterval(intervaloDeteccion.current);
  }, [camaraActiva, modelosListos, estadoRFID, personaDetectada]); 

  const registrarAccesoFacial = async (id: string, tipo: string, conf: number, nombre: string) => {
    try {
        const usuarioIdNum = parseInt(id);
        const payload = {
            usuario_id: usuarioIdNum, 
            tipo_usuario: tipo,
            metodo: 'Reconocimiento Facial',
            fecha: new Date().toISOString(),
            foto_verificacion_base64: webcamRef.current?.getScreenshot(),
            confianza_facial: conf
        };
        await axios.post(`${API_URL}/acceso`, payload);
        await cargarAccesos();
    } catch (error) {}
  };

  return (
    <div className="space-y-4 p-4 bg-gray-50/50 min-h-screen">
      <div className="flex items-center gap-2 mb-2">
          <h2 className="text-lg font-bold text-blue-900 flex items-center gap-2"><Activity className="text-orange-500" size={20}/> Monitor de Seguridad</h2>
          <span className="text-[10px] text-gray-400 bg-white px-2 py-0.5 rounded-full border border-gray-200">En Vivo</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* CÁMARA */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-900 to-blue-800 p-3 flex justify-between items-center text-white">
            <h3 className="font-bold text-sm flex items-center gap-2"><Camera size={16} className="text-orange-400"/> Biometría y Scanner QR</h3>
            <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">{mensajeEstado}</span>
          </div>
          <div className="p-3">
            <div className="bg-black rounded-lg overflow-hidden relative aspect-video flex items-center justify-center border-2 border-gray-800 shadow-inner">
              {camaraActiva ? (
                <div className="relative w-full h-full">
                  <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" className="absolute w-full h-full object-cover" 
                    videoConstraints={{ width: { ideal: 1920 }, height: { ideal: 1080 } }} 
                  />
                  <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full pointer-events-none" />
                  
                  {/* 🔥 BANNER MEJORADO: Verde para Rostro, Morado para QR, Rojo para Error */}
                  {personaDetectada && (
                    <div className={`absolute top-2 left-1/2 -translate-x-1/2 text-white px-3 py-1 rounded-full font-bold text-xs shadow-lg z-20 flex gap-1 items-center animate-bounce-in
                      ${personaDetectada.nombre === 'No Autorizado' ? 'bg-red-500' : 
                        personaDetectada.tipo === 'qr' ? 'bg-purple-600' : 'bg-green-500'}`}>
                      {personaDetectada.tipo === 'qr' ? <QrCode size={14}/> : <UserCheck size={14}/>} 
                      {personaDetectada.nombre}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center text-gray-500 p-4">
                    <Camera size={32} className="mx-auto mb-2 opacity-30"/>
                    <p className="text-xs font-bold text-gray-400">{mensajeEstado}</p>
                    {!modelosListos && <Loader className="animate-spin mx-auto mt-2 text-blue-500" size={20}/>}
                </div>
              )}
            </div>
            <div className="mt-3 flex gap-2">
              <button onClick={() => setCamaraActiva(!camaraActiva)} disabled={!modelosListos} className={`flex-1 py-2 rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm ${camaraActiva ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200' : 'bg-green-50 text-green-600 hover:bg-green-100 border border-green-200 disabled:opacity-50'}`}>
                {camaraActiva ? <><StopCircle size={14}/> Detener Sistema</> : <><PlayCircle size={14}/> Iniciar Sistema</>}
              </button>
            </div>
          </div>
        </div>

        {/* RFID / LECTOR QR */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
          <div className={`bg-gradient-to-r p-3 text-white flex justify-between items-center ${arduinoConectado ? 'from-green-600 to-green-700' : 'from-gray-600 to-gray-700'}`}>
            <h3 className="font-bold text-sm flex items-center gap-2"><CreditCard size={16}/> Lector RFID / QR</h3>
            <p className="text-[10px] bg-black/20 px-2 py-0.5 rounded-full flex items-center gap-1"><Zap size={10}/> {arduinoConectado ? 'Online' : 'Offline'}</p>
          </div>
          
          <div className="p-4 flex-1 flex flex-col gap-3 justify-center">
            <div className={`rounded-lg p-6 text-center transition-all border flex flex-col items-center justify-center min-h-[160px]
                ${estadoRFID === 'esperando' ? 'bg-gray-50 border-gray-200 border-dashed' : 
                  estadoRFID === 'procesando' ? 'bg-blue-50 border-blue-200 animate-pulse' : 
                  estadoRFID === 'exito' ? 'bg-green-50 border-green-200' : 
                  estadoRFID === 'inactivo' ? 'bg-red-50 border-red-200' : 
                  'bg-gray-50 border-gray-200'}`}>
              
              {estadoRFID === 'esperando' && <><CreditCard size={40} className="text-gray-300 mb-2"/><p className="text-gray-500 text-xs font-medium">{mensajeRFID}</p></>}
              {estadoRFID === 'procesando' && <><Loader size={40} className="text-blue-500 animate-spin mb-2"/><p className="text-blue-600 text-xs font-bold">{mensajeRFID}</p></>}
              
              {estadoRFID === 'exito' && personaRFID && (
                <div className="animate-bounce-in">
                    <CheckCircle size={40} className="text-green-500 mx-auto mb-2"/>
                    <p className="text-base font-bold text-green-800">{personaRFID.primer_nombre} {personaRFID.primer_apellido}</p>
                    <p className="text-[10px] text-green-600 font-bold uppercase mt-1">{mensajeRFID}</p>
                </div>
              )}
              
              {estadoRFID === 'inactivo' && (
                <div className="animate-shake">
                    <ShieldBan size={40} className="text-red-500 mx-auto mb-2"/>
                    <p className="text-red-700 text-sm font-bold uppercase">ACCESO DENEGADO</p>
                    <p className="text-[10px] text-red-500 mt-1">{mensajeRFID}</p>
                </div>
              )}

              {estadoRFID === 'error' && (
                <div className="animate-shake">
                    <XCircle size={40} className="text-red-500 mx-auto mb-2"/>
                    <p className="text-red-700 text-sm font-bold uppercase">ERROR</p>
                    <p className="text-[10px] text-red-500 mt-1">{mensajeRFID}</p>
                </div>
              )}
            </div>
            
            <input ref={inputRFIDRef} type="text" value={codigoRFID} onChange={(e) => setCodigoRFID(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-center font-mono text-xs opacity-50 focus:opacity-100 transition-all" placeholder="Input de lectura manual..." autoFocus />
          </div>
        </div>
      </div>

      {/* LISTA ACCESOS */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden border-t-4 border-orange-500 mt-4">
        <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-bold text-blue-900 text-sm flex items-center gap-2"><Clock size={16} className="text-orange-500"/> Últimos Accesos</h3>
          <span className="text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-bold border border-green-100 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> LIVE</span>
        </div>
        <div className="p-3 grid grid-cols-1 md:grid-cols-3 gap-2 max-h-40 overflow-y-auto custom-scrollbar">
          {accesos.length === 0 ? <p className="col-span-3 text-center text-xs text-gray-400 py-4">Esperando registros...</p> : 
            accesos.map((acc) => (
              <div key={acc.id} className="flex items-center gap-2 p-2 hover:bg-blue-50 rounded-lg border border-gray-100 transition-colors">
                <div className="w-8 h-8 rounded-full bg-blue-900 text-white flex items-center justify-center font-bold text-xs">{acc.primer_nombre?.[0]}</div>
                <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-700 truncate text-xs">{acc.primer_nombre} {acc.primer_apellido}</p>
                    <p className="text-[9px] text-gray-500">{horaEcuador(acc.fecha)} • {acc.metodo}</p>
                </div>
              </div>
            ))
          }
        </div>
      </div>

      {/* ESTADO DEL SISTEMA (FOOTER) */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm mt-4">
        <h4 className="text-blue-900 font-bold text-xs uppercase tracking-wider flex items-center gap-2 mb-3">
            <Activity size={16}/> ESTADO DEL SISTEMA
        </h4>
        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
                <p className="text-[11px] text-gray-600 flex items-center gap-2">
                    <span className={`w-3 h-3 rounded flex items-center justify-center ${modelosListos ? 'bg-green-500' : 'bg-gray-300'}`}>
                        {modelosListos && <CheckCircle size={8} className="text-white"/>}
                    </span>
                    Modelos IA: <span className={modelosListos ? 'text-green-600 font-bold' : 'text-gray-400'}>{modelosListos ? 'CARGADOS' : 'CARGANDO...'}</span>
                </p>
                <p className="text-[11px] text-gray-600 flex items-center gap-2">
                    <Users size={12} className="text-blue-900"/> Rostros Habilitados: {totalPersonas}
                </p>
                <p className="text-[11px] text-gray-600 flex items-center gap-2">
                    <UserCheck size={12} className="text-orange-500"/> Visitantes: {totalVisitantes}
                </p>
            </div>
            <div className="space-y-1 border-l border-gray-100 pl-4">
                <p className="text-[11px] text-gray-600 flex items-center gap-2">
                    <span className="w-1 h-3 bg-blue-400 rounded-full"></span> Rostros Activos: {labeledDescriptors.current.length}
                </p>
                <p className="text-[11px] text-gray-600 flex items-center gap-2">
                    🤖 Arduino: <span className={`font-bold ${arduinoConectado ? 'text-green-600' : 'text-red-600'}`}>{arduinoConectado ? 'ONLINE' : 'OFFLINE'}</span>
                </p>
            </div>
        </div>
      </div>
    </div>
  );
}