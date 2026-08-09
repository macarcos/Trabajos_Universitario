import { Request, Response } from 'express';
import { supabase } from '../config/db'; // 🔥 Importamos Supabase
import crypto from 'crypto';

const getFechaEcuador = (): string => {
  const ahora = new Date();
  // Al guardar en Supabase, es mejor mandarle un formato ISO estándar y dejar que la base lo maneje
  return ahora.toISOString(); 
};

// ============================================
// ✨ VALIDAR CREDENCIALES (RFID Físico o Código QR)
// ============================================
export const validarRFID = async (req: Request, res: Response) => {
  try {
    const { codigo } = req.body;

    if (!codigo || codigo.trim().length < 4) {
      return res.status(200).json({ success: false, error: "Código inválido" });
    }

    const codigoLimpio = codigo.trim().toUpperCase();
    
    // 1. BUSCAR EN BD
    const { data: personas } = await supabase.from('personas')
      .select('*')
      .eq('estado', 'Activo')
      .or(`rfid_code.eq.${codigoLimpio},qr_token.eq.${codigoLimpio}`)
      .limit(1);

    if (!personas || personas.length === 0) {
      return res.status(200).json({ success: false, error: "Código no registrado o expirado" });
    }

    const persona = personas[0];

    // 2. VERIFICAR QUÉ MÉTODO ES Y SI ESTÁ HABILITADO
    const esRFIDFisico = (persona.rfid_code || '').toUpperCase() === codigoLimpio;
    const esQR = (persona.qr_token || '').toUpperCase() === codigoLimpio;

    if (esRFIDFisico && !persona.rfid_fisico_habilitado) return res.status(200).json({ success: false, error: "Tarjeta Física Deshabilitada" });
    if (esQR && !persona.qr_habilitado) return res.status(200).json({ success: false, error: "Acceso por QR Deshabilitado" });

    // 3. REGISTRAR ACCESO
    const tipoMetodo = esQR ? 'Código QR' : 'Tarjeta RFID';

    await supabase.from('accesos').insert([{ persona_id: persona.id, metodo: tipoMetodo, confianza_facial: 100 }]);

    // 🔥 4. ROTACIÓN DE SEGURIDAD (Si fue QR, generamos uno nuevo al instante)
    if (esQR) {
        const nuevoToken = crypto.randomBytes(8).toString('hex').toUpperCase();
        await supabase.from('personas').update({ qr_token: nuevoToken }).eq('id', persona.id);
    }

    return res.json({
      success: true,
      persona: {
        id: persona.id,
        primer_nombre: persona.primer_nombre,
        primer_apellido: persona.primer_apellido,
        tipo_persona: persona.tipo_persona,
        estado: persona.estado
      },
      metodo: tipoMetodo,
      mensaje: `✅ Bienvenido ${persona.primer_nombre}`
    });

  } catch (error) {
    console.error("❌ Error verificando credencial:", error);
    return res.status(200).json({ success: false, error: "Error interno" });
  }
};

// ============================================
// ✨ REGISTRAR ACCESO (FACIAL U OTROS)
// ============================================
export const registrarAcceso = async (req: Request, res: Response) => {
  try {
    const { usuario_id, tipo_usuario, metodo, foto_verificacion_base64, confianza_facial } = req.body; 
    
    if (metodo === 'Reconocimiento Facial' && tipo_usuario !== 'Visitante') {
       const { data: check } = await supabase.from('personas').select('rostro_habilitado').eq('id', usuario_id).single();
       if (check && !check.rostro_habilitado) {
           return res.status(200).json({ success: false, error: "Reconocimiento Facial Deshabilitado" });
       }
    }

    let personaId: number | null = null;
    let visitanteId: number | null = null;
    let nombreUsuario = "Usuario";

    if (tipo_usuario === 'Visitante') {
        visitanteId = Number(usuario_id);
        const { data: vCheck } = await supabase.from('solicitudes_visitantes').select('primer_nombre').eq('id', visitanteId).single();
        if (vCheck) nombreUsuario = vCheck.primer_nombre;
    } else {
        personaId = Number(usuario_id);
        const { data: pCheck } = await supabase.from('personas').select('primer_nombre').eq('id', personaId).single();
        if (pCheck) nombreUsuario = pCheck.primer_nombre;
    }

    await supabase.from('accesos').insert([{ 
        persona_id: personaId, visitante_id: visitanteId, metodo, 
        foto_verificacion_base64: foto_verificacion_base64 || null, confianza_facial: confianza_facial || null 
    }]);

    res.json({ success: true, message: `Bienvenido ${nombreUsuario}`, fecha: new Date().toISOString() });
  } catch (error) {
    console.error("❌ Error registro:", error);
    res.status(500).json({ error: "Error interno" });
  }
};

// ============================================
// 4. BORRAR HISTORIAL
// ============================================
export const borrarHistorial = async (req: Request, res: Response) => {
  try {
    const { adminName } = req.query;
    const { count } = await supabase.from('accesos').select('*', { count: 'exact', head: true });
    
    if (!count || count === 0) return res.json({ success: false, message: "No hay historial para borrar" });

    // Para borrar todo en Supabase de forma segura, se borra donde ID > 0
    await supabase.from('accesos').delete().gt('id', 0);

    const { data: admins } = await supabase.from('personas').select('id').in('tipo_persona', ['Admin', 'Administrador']);
    
    if (admins && admins.length > 0) {
        const titulo = "⚠️ Historial Eliminado";
        const mensaje = `El Admin "${adminName || 'Sistema'}" borró todo el historial (${count} registros eliminados).`;
        const notificaciones = admins.map(a => ({ persona_id: a.id, titulo, mensaje }));
        await supabase.from('notificaciones').insert(notificaciones);
    }

    res.json({ success: true, message: `Historial eliminado`, registros_eliminados: count });
  } catch (error: any) { res.status(500).json({ error: "Error al borrar", detalle: error.message }); }
};

// ============================================
// 🔥 OBTENER ÚLTIMOS ACCESOS Y FORMATOS
// ============================================
// Función auxiliar para mapear los JOIN de Supabase a nuestro formato JSON
const formatearAccesos = (data: any[]) => {
    return data.map((a: any) => ({
        id: a.id,
        metodo: a.metodo,
        fecha: a.fecha,
        confianza_facial: a.confianza_facial,
        foto_verificacion_base64: a.foto_verificacion_base64,
        primer_nombre: a.personas?.primer_nombre || a.solicitudes_visitantes?.primer_nombre || 'Desconocido',
        primer_apellido: a.personas?.primer_apellido || a.solicitudes_visitantes?.primer_apellido || '',
        cedula: a.personas?.cedula || a.solicitudes_visitantes?.cedula || '---',
        foto_url: a.personas?.foto_url || a.solicitudes_visitantes?.foto_base64,
        tipo_persona: a.visitante_id ? 'Visitante' : a.personas?.tipo_persona,
        correo: a.personas?.correo || a.solicitudes_visitantes?.correo || ''
    }));
};

export const obtenerUltimosAccesos = async (req: Request, res: Response) => {
  try {
    const { data } = await supabase.from('accesos')
      .select(`
        id, metodo, fecha, confianza_facial, foto_verificacion_base64, visitante_id,
        personas ( primer_nombre, primer_apellido, cedula, foto_url, tipo_persona, correo ),
        solicitudes_visitantes ( primer_nombre, primer_apellido, cedula, foto_base64, correo )
      `)
      .order('fecha', { ascending: false })
      .limit(20);

    res.json({ success: true, accesos: data ? formatearAccesos(data) : [] });
  } catch (e) { res.status(500).json({ error: "Error historial" }); }
};

export const obtenerHistorialCompleto = async (req: Request, res: Response) => {
  try {
    const { data } = await supabase.from('accesos')
      .select(`
        id, metodo, fecha, confianza_facial, foto_verificacion_base64, visitante_id,
        personas ( primer_nombre, primer_apellido, cedula, foto_url, tipo_persona, correo ),
        solicitudes_visitantes ( primer_nombre, primer_apellido, cedula, foto_base64, correo )
      `)
      .order('fecha', { ascending: false })
      .limit(1000);

    const mapeado = data ? formatearAccesos(data) : [];
    res.json({ success: true, total: mapeado.length, accesos: mapeado });
  } catch (error) { res.status(500).json({ error: "Error historial completo" }); }
};

export const verificarAccesoPorRFID = async (req: Request, res: Response) => {
    // La lógica de backup queda absorbida por ValidarRFID que ahora es universal
    return validarRFID(req, res);
};

// ============================================
// ESTADISTICAS Y GRÁFICOS (Procesados en JS)
// ============================================
export const obtenerEstadisticas = async (req: Request, res: Response) => {
  try {
    const hoyInicio = new Date(); hoyInicio.setHours(0,0,0,0);
    const hoyFin = new Date(); hoyFin.setHours(23,59,59,999);
    
    const mesInicio = new Date(); mesInicio.setDate(1); mesInicio.setHours(0,0,0,0);

    // Accesos Hoy
    const { data: accesosHoy } = await supabase.from('accesos').select('metodo').gte('fecha', hoyInicio.toISOString()).lte('fecha', hoyFin.toISOString());
    
    // Accesos Mes
    const { count: countMes } = await supabase.from('accesos').select('*', { count: 'exact', head: true }).gte('fecha', mesInicio.toISOString());

    // Agrupar por método hoy
    const porMetodo = (accesosHoy || []).reduce((acc: any, act: any) => {
        const met = act.metodo;
        const exists = acc.find((x: any) => x.metodo === met);
        if (exists) exists.cantidad++;
        else acc.push({ metodo: met, cantidad: 1 });
        return acc;
    }, []);

    res.json({ 
        success: true, 
        estadisticas: { 
            hoy: { total: accesosHoy?.length || 0, por_metodo: porMetodo }, 
            mes: { total: countMes || 0 } 
        } 
    });
  } catch (error: any) { res.status(500).json({ success: false, error: 'Error estadisticas' }); }
};

export const obtenerGraficos = async (req: Request, res: Response) => {
  try {
    const { fechaInicio, fechaFin, horaInicio, horaFin, tipoPersona } = req.query;
    
    // Obtenemos una ventana grande de tiempo
    let query = supabase.from('accesos').select(`
        fecha, metodo, visitante_id,
        personas ( tipo_persona ),
        solicitudes_visitantes ( estado )
    `);

    if (fechaInicio) query = query.gte('fecha', `${fechaInicio}T00:00:00.000Z`);
    if (fechaFin) query = query.lte('fecha', `${fechaFin}T23:59:59.999Z`);
    
    const { data: accesosRaw } = await query;
    let accesos = accesosRaw || [];

    // 🔥 FUNCIÓN AUXILIAR PARA EVITAR EL ERROR DE TYPESCRIPT
    const getTipo = (pData: any) => {
        if (!pData) return '';
        return Array.isArray(pData) ? pData[0]?.tipo_persona : pData.tipo_persona;
    };

    // Filtros en memoria
    if (horaInicio) accesos = accesos.filter(a => new Date(a.fecha).getHours() >= Number((horaInicio as string).split(':')[0]));
    if (horaFin) accesos = accesos.filter(a => new Date(a.fecha).getHours() <= Number((horaFin as string).split(':')[0]));
    
    if (tipoPersona) {
        if (tipoPersona === 'Visitante' || tipoPersona === 'General') {
            accesos = accesos.filter(a => a.visitante_id !== null);
        } else {
            // 🔥 APLICAMOS LA CORRECCIÓN AQUÍ
            accesos = accesos.filter(a => getTipo(a.personas) === tipoPersona);
        }
    }

    // Contadores
    let est = 0, doc = 0, adm = 0, vis = 0;
    const graficaMap: any = {};
    const graficaHoraMap: any = {};

    accesos.forEach(a => {
        // 🔥 APLICAMOS LA CORRECCIÓN AQUÍ TAMBIÉN
        const tipo = a.visitante_id ? 'Visitante' : getTipo(a.personas);
        
        if (tipo === 'Estudiante') est++;
        if (tipo === 'Docente') doc++;
        if (tipo === 'Administrativo') adm++;
        if (tipo === 'Visitante') vis++;

        const d = new Date(a.fecha);
        const diaClave = `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}`;
        const horaClave = d.getHours().toString().padStart(2, '0');

        graficaMap[diaClave] = (graficaMap[diaClave] || 0) + 1;
        graficaHoraMap[horaClave] = (graficaHoraMap[horaClave] || 0) + 1;
    });

    const graficaFinal = Object.keys(graficaMap).map(k => ({ name: k, accesos: graficaMap[k] }));
    const graficaHorasFinal = Array.from({ length: 24 }, (_, i) => {
        const h = i.toString().padStart(2, '0');
        return { hora: `${h}:00`, cantidad: graficaHoraMap[h] || 0 };
    });

    const { count: tPersonas } = await supabase.from('personas').select('*', { count: 'exact', head: true }).neq('tipo_persona', 'Admin');
    const { count: tVis } = await supabase.from('solicitudes_visitantes').select('*', { count: 'exact', head: true }).eq('estado', 'Aprobado');
    const totalGlobal = (tPersonas || 0) + (tVis || 0);

    const { data: ultimosData } = await supabase.from('accesos')
      .select(`id, metodo, fecha, visitante_id, personas ( primer_nombre, primer_apellido, tipo_persona ), solicitudes_visitantes ( primer_nombre, primer_apellido )`)
      .order('fecha', { ascending: false }).limit(10);

    // 🔥 EVITAMOS EL ERROR TAMBIÉN EN LOS RECIENTES
    const recientes = (ultimosData || []).map((a:any) => {
        const p = Array.isArray(a.personas) ? a.personas[0] : a.personas;
        const v = Array.isArray(a.solicitudes_visitantes) ? a.solicitudes_visitantes[0] : a.solicitudes_visitantes;
        
        return {
            primer_nombre: p?.primer_nombre || v?.primer_nombre || 'Desconocido',
            primer_apellido: p?.primer_apellido || v?.primer_apellido || '',
            tipo_persona: a.visitante_id ? 'Visitante' : p?.tipo_persona,
            metodo: a.metodo,
            fecha: a.fecha
        };
    });

    res.json({
      total: totalGlobal, total_accesos: accesos.length, total_visitantes: vis,
      estudiantes: est, docentes: doc, administrativos: adm, general: vis,
      recientes, grafica: graficaFinal.reverse(), graficaPorHora: graficaHorasFinal
    });

  } catch (error) { 
      console.error(error);
      res.status(500).json({ error: "Error obteniendo estadísticas" }); 
  }
};