import { Request, Response } from 'express';
import { supabase } from '../config/db'; 
// 🔥 AQUI SOLO AGREGUE 'enviarPinRecuperacion' AL IMPORT EXISTENTE
import { enviarCredenciales, notificarActualizacion, enviarPinRecuperacion } from '../config/mailer';
import { signAuthToken } from '../middleware/auth';
import crypto from 'crypto';

import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.CLOUDFLARE_R2_ENDPOINT as string,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID as string,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY as string,
  },
});

function parseBase64Input(input: string) {
  const trimmed = input.trim();
  const dataUri = /^data:([^;]+);base64,([\s\S]+)$/.exec(trimmed);
  if (dataUri) {
    return {
      contentType: dataUri[1].trim(),
      buffer: Buffer.from(dataUri[2], 'base64'),
    };
  }
  return null;
}

// ============================================
// 1. LOGIN
// ============================================
export const login = async (req: Request, res: Response) => {
  const { usuario, password } = req.body;
   
  try {
    const { data: u, error } = await supabase
      .from('personas')
      // 🔥 ASEGURAMOS QUE VENGAN CEDULA, CORREO Y TELEFONO EN EL LOGIN
      .select('id, primer_nombre, primer_apellido, tipo_persona, usuario, password, foto_url, qr_token, needs_password_reset, primera_entrada, estado, cedula, correo, telefono')
      .eq('usuario', usuario)
      .eq('password', password)
      .single();

    if (error || !u) {
      return res.status(401).json({ success: false, auth: false, message: 'Credenciales incorrectas' });
    }

    if (u.estado !== 'Activo') {
      return res.status(401).json({
        success: false, auth: false,
        message: '🚫 Tu cuenta se encuentra INACTIVA. Por favor, contacta al administrador para habilitar tu acceso.',
      });
    }

    const token = signAuthToken({
      id: Number(u.id),
      tipo_persona: String(u.tipo_persona),
      usuario: String(u.usuario),
    });

    res.json({
      auth: true,
      token,
      user: {
        id: u.id,
        usuario: u.usuario,
        nombre: `${u.primer_nombre} ${u.primer_apellido}`,
        tipo_persona: u.tipo_persona,
        foto_url: u.foto_url || '',
        qr_token: u.qr_token || '', 
        cedula: u.cedula || '',
        correo: u.correo || '',
        telefono: u.telefono || '',
        iniciales: (u.primer_nombre as string)[0] + (u.primer_apellido as string)[0],
        needs_password_reset: u.needs_password_reset === 1,
        primeraEntrada: u.primera_entrada === 1 && u.tipo_persona === 'Estudiante'
      }
    });

  } catch (error: any) {
    res.status(500).json({ success: false, auth: false, message: 'Error en el servidor' });
  }
};

// ============================================
// 2. REGISTRAR
// ============================================
export const registrar = async (req: Request, res: Response) => {
    const { 
        primer_nombre, segundo_nombre, primer_apellido, segundo_apellido, 
        cedula, telefono, correo, tipo_persona, rfid_code 
    } = req.body;

    try {
        if (!primer_nombre || !primer_apellido || !correo || !tipo_persona) {
            return res.status(400).json({ success: false, message: "Faltan campos obligatorios" });
        }
        
        const n1 = primer_nombre.charAt(0).toLowerCase();
        const a1 = primer_apellido.toLowerCase().replace(/\s/g, '');
        const a2 = segundo_apellido ? segundo_apellido.charAt(0).toLowerCase() : '';
        
        let usuarioBase = tipo_persona === 'Admin' || tipo_persona === 'Administrador'
            ? `${n1}${segundo_nombre ? segundo_nombre.charAt(0).toLowerCase() : 'x'}${a1}${a2}`
            : `${n1}${a1}${a2}`;

        let usuarioFinal = usuarioBase;
        let contador = 1;
        while (true) {
            const { data: check } = await supabase.from('personas').select('id').eq('usuario', usuarioFinal);
            if (!check || check.length === 0) break;
            usuarioFinal = `${usuarioBase}${contador}`;
            contador++;
        }

        let password = (tipo_persona === 'Admin' || tipo_persona === 'Administrador') ? crypto.randomBytes(4).toString('hex') : (cedula || crypto.randomBytes(4).toString('hex'));
        
        let qrTokenGenerado = (tipo_persona === 'Docente' || tipo_persona === 'Administrativo' || tipo_persona === 'Estudiante') 
          ? crypto.randomBytes(8).toString('hex').toUpperCase() : null;

        if (cedula) {
            const { data: cedulaExiste } = await supabase.from('personas').select('id').eq('cedula', cedula);
            if (cedulaExiste && cedulaExiste.length > 0) return res.status(400).json({ success: false, message: "El documento ya está registrado" });
        }
        if (rfid_code) {
            const { data: rfidExiste } = await supabase.from('personas').select('id').eq('rfid_code', rfid_code);
            if (rfidExiste && rfidExiste.length > 0) return res.status(400).json({ success: false, message: "El código RFID ya está asignado" });
        }

        const { data: resultado, error } = await supabase.from('personas').insert([{
            primer_nombre, segundo_nombre: segundo_nombre || null, primer_apellido, segundo_apellido: segundo_apellido || null,
            correo, tipo_persona, usuario: usuarioFinal, password, cedula: cedula || null, telefono: telefono || null, 
            qr_token: qrTokenGenerado, rfid_code: rfid_code || null, needs_password_reset: 1, 
            primera_entrada: tipo_persona === 'Estudiante' ? 1 : 0, matricula_aceptada: 0, 
            rostro_habilitado: 0, qr_habilitado: 0, rfid_fisico_habilitado: 0
        }]).select('id').single();

        if (error) throw error;

        try {
            enviarCredenciales(correo, `${primer_nombre} ${primer_apellido}`, tipo_persona, usuarioFinal, password);
        } catch (e) {}

        res.json({ success: true, usuario: usuarioFinal, password: password, id: resultado.id, message: 'Registrado correctamente' });

    } catch (e: any) {
        if (e.message?.includes("duplicate key") || e.code === '23505') return res.status(400).json({ success: false, message: "Datos duplicados" });
        res.status(500).json({ success: false, message: "Error interno" });
    }
};

// ============================================
// 3. LISTAR PERSONAS
// ============================================
export const obtenerPersonas = async (req: Request, res: Response) => {
  try {
    // 🔥 CORREGIDO: Usamos '*' para traer TODOS LOS CAMPOS incluyendo los habilitadores
    const { data } = await supabase.from('personas').select('*').order('created_at', { ascending: false });
    res.json(data || []);
  } catch (error) { res.status(500).json({ error: "Error lista" }); }
};

// ============================================
// 4. ELIMINAR PERSONA
// ============================================
export const eliminarPersona = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { adminName } = req.query;

    const { data: p } = await supabase.from('personas').select('*').eq('id', id).single();
    if (!p) return res.status(404).json({ error: "No encontrado" });

    // Supabase eliminará en cascada accesos, matriculas y notificaciones gracias a las reglas SQL que creamos
    await supabase.from('personas').delete().eq('id', id);

    const titulo = "⚠️ Usuario Eliminado";
    const mensaje = `El Admin "${adminName || 'Sistema'}" eliminó permanentemente al usuario: ${p.primer_nombre} ${p.primer_apellido}`;

    const { data: admins } = await supabase.from('personas').select('id').in('tipo_persona', ['Admin', 'Administrador']);
    if (admins && admins.length > 0) {
        const notificaciones = admins.map(admin => ({ persona_id: admin.id, titulo, mensaje }));
        await supabase.from('notificaciones').insert(notificaciones);
    }

    res.json({ success: true, message: "Usuario eliminado y notificación generada" });
  } catch (error) { 
    res.status(500).json({ error: "Error eliminar" }); 
  }
};

// ============================================
// 5. ACTUALIZAR PERSONA
// ============================================
export const actualizarPersona = async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    const { data: current } = await supabase.from('personas').select('*').eq('id', id).single();
    if (!current) return res.status(404).json({ error: "No encontrado" });
    
    const body = req.body;
    let foto_url = body.foto_url ?? current.foto_url; 

    // 🔥 SUBIR FOTO A CLOUDFLARE R2
    if (body.foto_url && body.foto_url.startsWith('data:image')) {
        const parsedImage = parseBase64Input(body.foto_url);
        if (parsedImage) {
            const fileName = `tesis_personas/fotos/${Date.now()}-${id}.jpg`;
            const command = new PutObjectCommand({
                Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME as string,
                Key: fileName,
                Body: parsedImage.buffer,
                ContentType: parsedImage.contentType,
            });
            await s3.send(command);
            foto_url = `${process.env.CLOUDFLARE_R2_PUBLIC_URL}/${fileName}`;
        }
    }

    let tipoCambio = "";
    let mensajeNotif = "";

    const esSoloRotacionQR = Object.keys(body).length === 1 && body.qr_token !== undefined;

    if (!esSoloRotacionQR) {
        if (body.rostro_habilitado !== undefined || body.qr_habilitado !== undefined || body.rfid_fisico_habilitado !== undefined) {
            tipoCambio = "Actualización de Credenciales";
            mensajeNotif = "Se ha modificado la configuración de tus credenciales de acceso.";
        } else if (body.vector_facial !== undefined || body.foto_url !== undefined) {
            tipoCambio = "Registro Facial Actualizado";
            mensajeNotif = "Se ha actualizado tu foto de perfil y datos biométricos.";
        } else if (body.primer_nombre || body.primer_apellido || body.telefono || body.correo || body.cedula) {
            tipoCambio = "Actualización de Datos Personales";
            mensajeNotif = "Tus datos personales han sido actualizados en el sistema.";
        }
    }

    const { error } = await supabase.from('personas').update({
        primer_nombre: body.primer_nombre ?? current.primer_nombre, 
        segundo_nombre: body.segundo_nombre ?? current.segundo_nombre, 
        primer_apellido: body.primer_apellido ?? current.primer_apellido, 
        segundo_apellido: body.segundo_apellido ?? current.segundo_apellido, 
        correo: body.correo ?? current.correo, 
        telefono: body.telefono ?? current.telefono, 
        cedula: body.cedula ?? current.cedula, 
        estado: body.estado ?? current.estado, 
        rfid_code: body.rfid_code ?? current.rfid_code,
        vector_facial: body.vector_facial ?? current.vector_facial, 
        foto_url: foto_url, 
        qr_token: body.qr_token ?? current.qr_token,
        rostro_habilitado: body.rostro_habilitado !== undefined ? (body.rostro_habilitado ? 1 : 0) : current.rostro_habilitado, 
        qr_habilitado: body.qr_habilitado !== undefined ? (body.qr_habilitado ? 1 : 0) : current.qr_habilitado, 
        rfid_fisico_habilitado: body.rfid_fisico_habilitado !== undefined ? (body.rfid_fisico_habilitado ? 1 : 0) : current.rfid_fisico_habilitado
    }).eq('id', id);

    if (error) throw error;

    if (tipoCambio) {
        try { notificarActualizacion(current.correo, `${current.primer_nombre} ${current.primer_apellido} - ${tipoCambio}`); } catch(e) {}
        await supabase.from('notificaciones').insert([{ persona_id: id, titulo: tipoCambio, mensaje: mensajeNotif }]);
    }
    
    res.json({ success: true, notificacion: tipoCambio ? { titulo: tipoCambio, mensaje: mensajeNotif } : null });

  } catch (error: any) { 
    if (error.code === '23505') return res.status(400).json({ success: false, message: "Dato duplicado" });
    res.status(500).json({ success: false, message: "Error al actualizar" }); 
  }
};

// ============================================
// 6. CAMBIAR PASSWORD
// ============================================
export const cambiarPassword = async (req: Request, res: Response) => {
  const { usuario_id, nueva_password } = req.body;
  try {
    await supabase.from('personas').update({ password: nueva_password, needs_password_reset: 0 }).eq('id', usuario_id);
    res.json({ success: true, message: "Contraseña actualizada correctamente" });
  } catch (error: any) { res.status(500).json({ error: "Error al cambiar contraseña" }); }
};

// ============================================
// 7. OBTENER VECTORES 
// ============================================
export const obtenerVectoresFaciales = async (req: Request, res: Response) => {
  try {
    const { data: personas } = await supabase.from('personas')
      .select('id, primer_nombre, primer_apellido, vector_facial, foto_url, estado, tipo_persona, rostro_habilitado')
      .or('vector_facial.not.is.null,foto_url.not.is.null');

    const { data: visitantesRaw } = await supabase.from('solicitudes_visitantes')
      .select('id, primer_nombre, primer_apellido, foto_base64, estado, fecha_expiracion')
      .eq('estado', 'Aprobado')
      .not('foto_base64', 'is', null);
    
    const ahora = new Date();
    const visitantes = (visitantesRaw || [])
      .filter((v: any) => new Date(v.fecha_expiracion) > ahora)
      .map((v: any) => ({
        id: v.id, primer_nombre: v.primer_nombre, primer_apellido: v.primer_apellido,
        vector_facial: null, foto_url: v.foto_base64, estado: 'Aprobado', tipo_persona: 'Visitante', rostro_habilitado: 1
      }));

    res.json({ success: true, personas: [...(personas || []), ...visitantes] });
  } catch (error) { res.status(500).json({ error: "Error vectores" }); }
};

export const buscarPorRFID = async (req: Request, res: Response) => {
  try {
    const { rfid_code } = req.params;
    const { data: persona } = await supabase.from('personas').select('*').eq('rfid_code', rfid_code).single();
    if (!persona) return res.status(404).json({ success: false, error: 'No registrado' });
    if (persona.estado !== 'Activo') return res.status(403).json({ success: false, error: 'Inactivo' });
    res.json({ success: true, persona });
  } catch (error) { res.status(500).json({ error: "Error RFID" }); }
};

// ============================================
// 8. FUNCIONES DE NOTIFICACIONES 
// ============================================
export const obtenerNotificaciones = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { data } = await supabase.from('notificaciones').select('*').eq('persona_id', id).order('fecha', { ascending: false }).limit(20);
    res.json(data || []);
  } catch (error) { res.status(500).json({ error: "Error notificaciones" }); }
};

export const marcarNotificacionesLeidas = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await supabase.from('notificaciones').update({ leida: 1 }).eq('persona_id', id);
    res.json({ success: true });
  } catch (error) { res.status(500).json({ error: "Error marcar leídas" }); }
};

// ============================================
// 9. RECUPERAR CONTRASEÑA: SOLICITAR PIN
// ============================================
export const solicitarRecuperacion = async (req: Request, res: Response) => {
  const { cedula, usuario } = req.body;

  try {
    // 1. Verificar que el usuario y la cédula coincidan en la base de datos
    const { data: persona, error } = await supabase
      .from('personas')
      .select('id, correo, primer_nombre, primer_apellido')
      .eq('cedula', cedula)
      .eq('usuario', usuario)
      .single();

    if (error || !persona || !persona.correo) {
      return res.status(400).json({ error: "Datos incorrectos o usuario sin correo registrado." });
    }

    // 2. Generar un PIN aleatorio de 6 dígitos
    const pin = Math.floor(100000 + Math.random() * 900000).toString();

    // 3. Guardar el PIN en la base de datos 
    const { error: updateError } = await supabase
      .from('personas')
      .update({ reset_token: pin })
      .eq('id', persona.id);

    if (updateError) throw updateError;

    // 🔥 4. AQUI SE HABILITO EL ENVIO DEL CORREO REAL 
    enviarPinRecuperacion(persona.correo, `${persona.primer_nombre} ${persona.primer_apellido}`, pin);
    console.log(`PIN de recuperación para ${persona.correo}: ${pin}`); 

    res.json({ success: true, message: "PIN enviado al correo." });
  } catch (error) {
    res.status(500).json({ error: "Error al procesar la solicitud." });
  }
};

// ============================================
// 10. RECUPERAR CONTRASEÑA: VERIFICAR PIN
// ============================================
export const verificarCodigoRecuperacion = async (req: Request, res: Response) => {
  const { cedula, usuario, codigo } = req.body;

  try {
    const { data: persona, error } = await supabase
      .from('personas')
      .select('id, reset_token')
      .eq('cedula', cedula)
      .eq('usuario', usuario)
      .single();

    if (error || !persona) {
      return res.status(400).json({ error: "Datos incorrectos." });
    }

    if (persona.reset_token !== codigo) {
      return res.status(400).json({ error: "El PIN ingresado es incorrecto." });
    }

    res.json({ success: true, message: "PIN verificado correctamente." });
  } catch (error) {
    res.status(500).json({ error: "Error al verificar el PIN." });
  }
};

// ============================================
// 11. RECUPERAR CONTRASEÑA: CAMBIAR CONTRASEÑA
// ============================================
export const resetearPasswordOlvidada = async (req: Request, res: Response) => {
  const { cedula, usuario, codigo, nueva_password } = req.body;

  try {
    // Verificar por última vez el PIN por seguridad
    const { data: persona, error } = await supabase
      .from('personas')
      .select('id, reset_token')
      .eq('cedula', cedula)
      .eq('usuario', usuario)
      .single();

    if (error || !persona || persona.reset_token !== codigo) {
      return res.status(400).json({ error: "Autorización denegada o PIN inválido." });
    }

    // Actualizar la contraseña y borrar el PIN de seguridad
    const { error: updateError } = await supabase
      .from('personas')
      .update({ 
        password: nueva_password, 
        reset_token: null, // Limpiamos el token
        needs_password_reset: 0 
      })
      .eq('id', persona.id);

    if (updateError) throw updateError;

    res.json({ success: true, message: "Contraseña actualizada exitosamente." });
  } catch (error) {
    res.status(500).json({ error: "Error al cambiar la contraseña." });
  }
};