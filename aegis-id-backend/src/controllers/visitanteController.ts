import { Request, Response } from 'express';
import { supabase } from '../config/db'; 
import { enviarCredenciales, enviarRechazoVisitante } from '../config/mailer';

// ============================================
// 🔥 1. CONFIGURACIÓN CLOUDFLARE R2 (Cero Cloudinary)
// ============================================
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.CLOUDFLARE_R2_ENDPOINT as string,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID as string,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY as string,
  },
});

// Función auxiliar para transformar el Base64 en archivo leíble por S3/R2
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
// 1. CREAR SOLICITUD
// ============================================
export const crearSolicitudVisitante = async (req: Request, res: Response) => {
    try {
        const {
            primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
            cedula, correo, telefono, foto_base64, descripcion,
            documento_base64, nombre_documento
        } = req.body;

        if (!primer_nombre || !primer_apellido || !cedula || !correo || !telefono) {
            return res.status(400).json({ error: "Faltan campos obligatorios" });
        }

        // 🔍 Verificar si tiene una solicitud REALMENTE activa
        const { data: solicitudesActivas } = await supabase
            .from('solicitudes_visitantes')
            .select('id, estado, fecha_expiracion')
            .eq('cedula', cedula)
            .or(`estado.eq.Pendiente,and(estado.eq.Aprobado,fecha_expiracion.gt.${new Date().toISOString()})`)
            .limit(1);

        if (solicitudesActivas && solicitudesActivas.length > 0) {
            const estadoActual = solicitudesActivas[0].estado;
            let mensajeError = "Ya tienes una solicitud activa.";
            if (estadoActual === 'Pendiente') mensajeError = "Ya tienes una solicitud pendiente de aprobación.";
            else mensajeError = "Tu acceso aún está vigente (menos de 24h). No puedes solicitar otro hasta que expire.";
            
            return res.status(400).json({ error: mensajeError });
        }

        // 🔥 SUBIR ARCHIVOS A CLOUDFLARE R2
        let fotoUrl = null;
        let documentoUrl = null;

        if (foto_base64 && foto_base64.startsWith('data:')) {
            const parsedFoto = parseBase64Input(foto_base64);
            if (parsedFoto) {
                const fileName = `tesis_visitantes/fotos/${Date.now()}-${cedula}.jpg`;
                const command = new PutObjectCommand({
                    Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME as string,
                    Key: fileName,
                    Body: parsedFoto.buffer,
                    ContentType: parsedFoto.contentType,
                });
                await s3.send(command);
                fotoUrl = `${process.env.CLOUDFLARE_R2_PUBLIC_URL}/${fileName}`;
            }
        }

        if (documento_base64 && documento_base64.startsWith('data:')) {
            const parsedDoc = parseBase64Input(documento_base64);
            if (parsedDoc) {
                const ext = parsedDoc.contentType.includes('pdf') ? '.pdf' : '.jpg';
                const fileName = `tesis_visitantes/documentos/${Date.now()}-${cedula}${ext}`;
                const command = new PutObjectCommand({
                    Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME as string,
                    Key: fileName,
                    Body: parsedDoc.buffer,
                    ContentType: parsedDoc.contentType,
                });
                await s3.send(command);
                documentoUrl = `${process.env.CLOUDFLARE_R2_PUBLIC_URL}/${fileName}`;
            }
        }

        // 🔥 GUARDAR EN SUPABASE
        const { data: resultado, error } = await supabase.from('solicitudes_visitantes').insert([{
            primer_nombre, 
            segundo_nombre: segundo_nombre || null, 
            primer_apellido, 
            segundo_apellido: segundo_apellido || null,
            cedula, correo, telefono, descripcion,
            foto_base64: fotoUrl, 
            documento_base64: documentoUrl, 
            nombre_documento: nombre_documento || null,
            estado: 'Pendiente'
        }]).select('id').single();

        if (error) throw error;

        res.status(201).json({ success: true, message: "Solicitud enviada correctamente.", id: resultado.id });
    } catch (error) {
        console.error("Error creando solicitud:", error);
        res.status(500).json({ error: "Error al crear solicitud" });
    }
};

// ============================================
// 2. OBTENER TODAS
// ============================================
export const obtenerSolicitudes = async (req: Request, res: Response) => {
    try {
        const { data: todas } = await supabase.from('solicitudes_visitantes')
            .select('*')
            .order('fecha_solicitud', { ascending: false });

        if (!todas) return res.json([]);

        const unicasPorCedula = new Map();
        const statsPorCedula: any = {};

        for (const sol of todas) {
            if (!statsPorCedula[sol.cedula]) statsPorCedula[sol.cedula] = { aprobados: 0, rechazados: 0 };
            if (sol.estado === 'Aprobado') statsPorCedula[sol.cedula].aprobados++;
            if (sol.estado === 'Rechazado') statsPorCedula[sol.cedula].rechazados++;

            if (!unicasPorCedula.has(sol.cedula)) {
                unicasPorCedula.set(sol.cedula, sol);
            }
        }

        const resultadoFinal = Array.from(unicasPorCedula.values()).map((sol: any) => ({
            ...sol,
            total_aprobados: statsPorCedula[sol.cedula].aprobados,
            total_rechazados: statsPorCedula[sol.cedula].rechazados
        }));

        res.json(resultadoFinal);
    } catch (error: any) {
        res.status(500).json({ error: "Error al obtener solicitudes" });
    }
};

// ============================================
// 3. APROBAR SOLICITUD
// ============================================
export const aprobarSolicitud = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const { data: datos } = await supabase.from('solicitudes_visitantes').select('*').eq('id', id).single();
        if (!datos) return res.status(404).json({ error: "No encontrada" });

        const fechaExpiracion = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

        await supabase.from('solicitudes_visitantes').update({
            estado: 'Aprobado',
            fecha_expiracion: fechaExpiracion,
            razon_rechazo: 'Acceso concedido por 24 horas'
        }).eq('id', id);

        try {
            await enviarCredenciales(datos.correo, `${datos.primer_nombre} ${datos.primer_apellido}`, 
                'Visitante - Acceso APROBADO', 'Acceso Biométrico', 'Usa tu Rostro');
        } catch (e) { }

        res.json({ success: true, message: "Acceso habilitado por 24 horas.", fecha_expiracion: fechaExpiracion });
    } catch (error: any) {
        res.status(500).json({ error: "Error al aprobar", detalle: error.message });
    }
};

// ============================================
// 4. RECHAZAR SOLICITUD
// ============================================
export const rechazarSolicitud = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { razon_rechazo } = req.body;

        const { data: datos } = await supabase.from('solicitudes_visitantes').select('*').eq('id', id).single();
        if (!datos) return res.status(404).json({ error: "No encontrada" });

        const razonFinal = razon_rechazo || "Los datos no cumplen con las políticas de acceso.";

        await supabase.from('solicitudes_visitantes').update({
            estado: 'Rechazado',
            razon_rechazo: razonFinal,
            fecha_expiracion: null
        }).eq('id', id);

        try {
            await enviarRechazoVisitante(datos.correo, `${datos.primer_nombre} ${datos.primer_apellido}`, razonFinal);
        } catch (e) { }

        res.json({ success: true, message: "Solicitud rechazada" });
    } catch (error: any) {
        res.status(500).json({ error: "Error al rechazar", detalle: error.message });
    }
};

// ============================================
// 5. CORREGIR DECISIÓN
// ============================================
export const corregirDecision = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await supabase.from('solicitudes_visitantes').update({
            estado: 'Pendiente',
            fecha_expiracion: null,
            razon_rechazo: null
        }).eq('id', id);
        
        res.json({ success: true, message: "Solicitud reseteada a Pendiente" });
    } catch (error: any) {
        res.status(500).json({ error: "Error al corregir" });
    }
};

// ============================================
// 6. ELIMINAR MASIVO
// ============================================
export const eliminarSolicitudes = async (req: Request, res: Response) => {
    try {
        const { tipo, admin_id } = req.body;
        let query = supabase.from('solicitudes_visitantes').delete();
        let nombreTipo = "";

        if (tipo === 'Todo') {
            query = query.neq('estado', 'Pendiente');
            nombreTipo = "procesadas";
        } else if (tipo === 'Expirado') {
            query = query.eq('estado', 'Aprobado').lt('fecha_expiracion', new Date().toISOString());
            nombreTipo = "expiradas";
        } else {
            query = query.eq('estado', tipo);
            nombreTipo = tipo.toLowerCase();
        }

        const { data, error } = await query.select('id');

        if (error) throw error;

        const total = data ? data.length : 0;

        if (total === 0) {
            return res.status(200).json({ success: false, message: `No existen solicitudes ${nombreTipo} para eliminar.` });
        }

        const { data: admin } = await supabase.from('personas').select('primer_nombre').eq('id', admin_id).single();
        const adminNombre = admin?.primer_nombre || "Un Administrador";

        const { data: adminsList } = await supabase.from('personas').select('id').eq('tipo_persona', 'Admin');
        if (adminsList) {
            const notifs = adminsList.map(a => ({
                persona_id: a.id,
                titulo: 'Limpieza Historial',
                mensaje: `${adminNombre} eliminó ${total} registros ${nombreTipo}.`
            }));
            await supabase.from('notificaciones').insert(notifs);
        }

        res.json({ success: true, message: `Se eliminaron ${total} registros correctamente.` });

    } catch (error: any) {
        res.status(500).json({ error: "Error interno", detalle: error.message });
    }
};

// ============================================
// 7. ELIMINAR INDIVIDUAL
// ============================================
export const eliminarSolicitudIndividual = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { error } = await supabase.from('solicitudes_visitantes').delete().eq('id', id);
        if (error) throw error;
        
        res.json({ success: true, message: "Registro eliminado correctamente" });
    } catch (error: any) {
        res.status(500).json({ success: false, error: "Error interno al eliminar" });
    }
};