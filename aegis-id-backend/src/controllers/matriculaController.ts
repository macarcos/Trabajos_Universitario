import { Request, Response } from 'express';
import { supabase } from '../config/db';

// ============================================
// 1. OBTENER PERÍODOS DISPONIBLES (INTELIGENTE - DATE AWARE)
// ============================================
export const obtenerPeriodsDisponibles = async (req: Request, res: Response) => {
  try {
    // Obtenemos la fecha exacta de hoy en formato YYYY-MM-DD
    const hoy = new Date().toISOString().split('T')[0];

    // Buscamos el periodo que esté activo y donde la fecha actual encaje
    const { data, error } = await supabase.from('periodos')
      .select('id, nombre, fecha_inicio, fecha_fin, estado')
      .eq('estado', 'Activo')
      .lte('fecha_inicio', hoy) // La fecha de inicio debe ser <= a hoy
      .gte('fecha_fin', hoy)    // La fecha de fin debe ser >= a hoy
      .order('fecha_inicio', { ascending: false });

    if (error) throw error;

    res.json({ success: true, periodos: data || [] });
  } catch (error) {
    res.status(500).json({ error: "Error al obtener periodos" });
  }
};

// ============================================
// 2. ACEPTAR MATRÍCULA ✅ GENERAR QR TOKEN
// ============================================
export const aceptarMatricula = async (req: Request, res: Response) => {
  const { persona_id, periodo_id } = req.body;

  try {
    if (!persona_id || !periodo_id) return res.status(400).json({ error: "Se requiere persona_id y periodo_id" });

    // ✅ VERIFICAR ESTUDIANTE
    const { data: persona } = await supabase.from('personas').select('id, tipo_persona, qr_token').eq('id', persona_id).single();
    if (!persona) return res.status(404).json({ error: "Persona no encontrada" });
    if (persona.tipo_persona !== 'Estudiante') return res.status(403).json({ error: "Solo estudiantes pueden aceptar matrícula" });

    // ✅ VERIFICAR PERIODO
    const { data: periodo } = await supabase.from('periodos').select('id').eq('id', periodo_id).eq('estado', 'Activo').single();
    if (!periodo) return res.status(404).json({ error: "Periodo no encontrado o inactivo" });

    // ✅ VERIFICAR MATRICULA EXISTENTE
    const { data: matriculaExistente } = await supabase.from('matriculas').select('id').eq('persona_id', persona_id).eq('periodo_id', periodo_id);
    if (matriculaExistente && matriculaExistente.length > 0) return res.status(400).json({ error: "Ya has aceptado matrícula en este periodo" });

    // ✅ GENERAR qr_token
    let qrToken = persona.qr_token;
    
    if (!qrToken) {
      const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      qrToken = '';
      for (let i = 0; i < 8; i++) qrToken += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
      
      await supabase.from('personas').update({ qr_token: qrToken, qr_habilitado: 1 }).eq('id', persona_id);
    }

    // ✅ REGISTRAR MATRÍCULA
    const { data: resultado, error: errorInsert } = await supabase.from('matriculas').insert([{
        persona_id,
        periodo_id,
        estado: 'Activa',
        fecha_aceptacion: new Date().toISOString()
    }]).select('id').single();

    if (errorInsert) throw errorInsert;

    // ✅ ACTUALIZAR FLAG
    await supabase.from('personas').update({ matricula_aceptada: 1 }).eq('id', persona_id);

    res.json({
      success: true,
      message: "✅ Matrícula aceptada correctamente",
      matricula: {
        id: resultado.id,
        persona_id,
        periodo_id,
        qr_token: qrToken,
        qr_habilitado: 1,
        fecha_aceptacion: new Date().toISOString()
      }
    });

  } catch (error) {
    res.status(500).json({ error: "Error al aceptar matrícula" });
  }
};

// ============================================
// 3. RECHAZAR MATRÍCULA
// ============================================
export const rechazarMatricula = async (req: Request, res: Response) => {
  const { persona_id, periodo_id } = req.body;

  try {
    if (!persona_id || !periodo_id) return res.status(400).json({ error: "Se requiere persona_id y periodo_id" });

    // ✅ VERIFICAR MATRÍCULA
    const { data: matricula } = await supabase.from('matriculas').select('id').eq('persona_id', persona_id).eq('periodo_id', periodo_id);
    if (!matricula || matricula.length === 0) return res.status(404).json({ error: "Matrícula no encontrada" });

    // ✅ ELIMINAR Y RESETEAR
    await supabase.from('matriculas').delete().eq('persona_id', persona_id).eq('periodo_id', periodo_id);
    await supabase.from('personas').update({ matricula_aceptada: 0 }).eq('id', persona_id);

    res.json({ success: true, message: "✅ Matrícula rechazada" });
  } catch (error) {
    res.status(500).json({ error: "Error al rechazar matrícula" });
  }
};

// ============================================
// 4. OBTENER MATRÍCULAS (VERIFICAR SEMESTRE ACTUAL)
// ============================================
export const obtenerMatriculasDelEstudiante = async (req: Request, res: Response) => {
  const { persona_id } = req.params;

  try {
    const hoy = new Date().toISOString().split('T')[0];

    // Buscamos si existe una matrícula para el estudiante QUE COINCIDA con un periodo actual
    const { data, error } = await supabase.from('matriculas')
      .select(`
        id, persona_id, periodo_id, estado, fecha_aceptacion,
        periodos!inner ( nombre, fecha_inicio, fecha_fin )
      `)
      .eq('persona_id', persona_id)
      .lte('periodos.fecha_inicio', hoy)
      .gte('periodos.fecha_fin', hoy)
      .order('fecha_aceptacion', { ascending: false });

    if (error) throw error;

    // Formatear respuesta para el frontend
    const matriculas = (data || []).map((m: any) => ({
        id: m.id,
        persona_id: m.persona_id,
        periodo_id: m.periodo_id,
        estado: m.estado,
        fecha_aceptacion: m.fecha_aceptacion,
        periodo_nombre: m.periodos?.nombre,
        fecha_inicio: m.periodos?.fecha_inicio,
        fecha_fin: m.periodos?.fecha_fin
    }));

    res.json({ success: true, matriculas });
  } catch (error) {
    res.status(500).json({ error: "Error al obtener matrículas" });
  }
};