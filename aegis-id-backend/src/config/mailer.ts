import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
});

// ==========================================
// 1. ENVIAR CREDENCIALES (REGISTRO)
// ==========================================
export const enviarCredenciales = async (email: string, nombre: string, tipo: string, usuario: string, pass: string) => {
  const esAdmin = tipo === 'Admin';
  const color = esAdmin ? '#FF5722' : '#004aad'; // Naranja o Azul
  const titulo = esAdmin ? 'ACCESO ADMINISTRATIVO' : 'BIENVENIDO A UNIACCESS';
  
  const html = `
    <div style="font-family: Arial; border: 2px solid ${color}; padding: 20px; max-width: 600px;">
      <h2 style="color: ${color}; text-align: center;">${titulo}</h2>
      <p>Hola <b>${nombre}</b>,</p>
      <p>Sus credenciales generadas son:</p>
      <div style="background: #f4f4f4; padding: 15px; border-radius: 5px;">
        <p>👤 <b>Usuario:</b> ${usuario}</p>
        <p>🔑 <b>Contraseña:</b> ${pass}</p>
      </div>
      <p style="font-size: 12px; color: grey;">UNEMI Seguridad</p>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: '"UNEMI Seguridad" <no-reply@unemi.edu.ec>',
      to: email,
      subject: `Credenciales - ${tipo}`,
      html: html
    });
    console.log(`📩 Correo de credenciales enviado a ${email}`);
  } catch (error) {
    console.error("❌ Error enviando correo:", error);
  }
};

// ==========================================
// 2. NOTIFICAR ACTUALIZACIÓN DE DATOS
// ==========================================
export const notificarActualizacion = async (email: string, nombre: string) => {
  const color = '#28a745'; // Verde para éxito
  
  const html = `
    <div style="font-family: Arial; border-top: 4px solid ${color}; padding: 20px; max-width: 600px; background-color: #f9f9f9;">
      <h2 style="color: #333;">🔔 Actualización de Datos</h2>
      <p>Estimado/a <b>${nombre}</b>,</p>
      <p>Le informamos que sus datos personales en la plataforma <b>UNIACCESS / eCampus</b> han sido modificados recientemente.</p>
      
      <div style="background: #fff; padding: 15px; border: 1px solid #ddd; border-radius: 5px; margin: 15px 0;">
        <p style="margin: 0;">✅ <b>Estado:</b> Actualización Exitosa</p>
        <p style="margin: 0;">📅 <b>Fecha:</b> ${new Date().toLocaleString()}</p>
      </div>

      <p style="font-size: 13px; color: #666;">Si usted no realizó este cambio, por favor contacte al administrador inmediatamente.</p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
      <p style="font-size: 11px; color: #999; text-align: center;">UNEMI Seguridad - Notificación Automática</p>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: '"UNEMI Seguridad" <no-reply@unemi.edu.ec>',
      to: email,
      subject: `🔔 Alerta de Seguridad - Datos Actualizados`,
      html: html
    });
    console.log(`📩 Notificación de actualización enviada a ${email}`);
  } catch (error) {
    console.error("❌ Error enviando notificación:", error);
  }
};

// ==========================================
// 3. ENVIAR RECHAZO VISITANTE
// ==========================================
export const enviarRechazoVisitante = async (email: string, nombreCompleto: string, razon: string) => {
    if (process.env.NODE_ENV === 'development') {
        console.log(`✉️ SIMULACIÓN EMAIL RECHAZO a ${email}. Razón: ${razon}`);
        return; 
    }
    
    try {
      const info = await transporter.sendMail({
          from: '"UniAccess - Acceso Campus" <' + process.env.MAIL_USER + '>',
          to: email,
          subject: "❌ Solicitud de Acceso RECHAZADA - UNEMI",
          html: `
              <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                  <h2 style="color: #003366;">Estimado/a ${nombreCompleto},</h2>
                  <p>Lamentamos informarle que su solicitud de acceso temporal al campus ha sido <strong>RECHAZADA</strong> por el equipo administrativo.</p>
                  
                  <h3 style="color: #CC0000; border-bottom: 1px solid #eee; padding-bottom: 5px;">Motivo del Rechazo:</h3>
                  <div style="background: #fef8f8; border-left: 5px solid #CC0000; padding: 10px 15px; margin-bottom: 20px;">
                      <p style="white-space: pre-wrap; margin: 0; font-size: 14px;">${razon}</p>
                  </div>
                  
                  <p>Por favor, revise la razón y, si aplica, puede enviar una nueva solicitud con la información corregida.</p>
                  <p>Atentamente,<br>Control de Acceso UniAccess UNEMI.</p>
              </div>
          `
      });
      console.log("Email de rechazo enviado: %s", info.messageId);
    } catch (error) {
      console.error("❌ Error enviando correo de rechazo:", error);
    }
};

// ==========================================
// 4. ENVIAR PIN DE RECUPERACIÓN DE CONTRASEÑA
// ==========================================
export const enviarPinRecuperacion = async (email: string, nombre: string, pin: string) => {
  const color = '#E65100'; // Un naranja alerta para indicar que es de seguridad
  
  const html = `
    <div style="font-family: Arial, sans-serif; border: 2px solid ${color}; padding: 25px; max-width: 600px; margin: 0 auto; background-color: #ffffff;">
      <h2 style="color: ${color}; text-align: center; border-bottom: 2px solid #f0f0f0; padding-bottom: 10px;">🔒 RECUPERACIÓN DE CONTRASEÑA</h2>
      
      <p style="color: #333333; font-size: 16px;">Hola <b>${nombre}</b>,</p>
      
      <p style="color: #555555; line-height: 1.5;">Hemos recibido una solicitud para restablecer la contraseña de tu cuenta en <b>AEGIS ID / eCampus</b>. Para continuar con el proceso, por favor ingresa el siguiente código de seguridad en la aplicación:</p>
      
      <div style="background: #fff8e1; border: 1px dashed ${color}; padding: 20px; text-align: center; border-radius: 8px; margin: 25px 0;">
        <p style="margin: 0; font-size: 14px; color: #666666; text-transform: uppercase; letter-spacing: 1px;">Tu Código de Verificación es:</p>
        <p style="margin: 10px 0 0 0; font-size: 36px; font-weight: bold; letter-spacing: 5px; color: ${color};">${pin}</p>
      </div>

      <p style="color: #d32f2f; font-size: 13px; font-weight: bold;">⚠️ IMPORTANTE: Este código es confidencial. No lo compartas con nadie.</p>
      
      <p style="font-size: 13px; color: #666666; line-height: 1.5;">Si tú no solicitaste este cambio, por favor ignora este correo. Tu cuenta sigue estando segura.</p>
      
      <hr style="border: 0; border-top: 1px solid #eeeeee; margin: 30px 0 20px 0;">
      <p style="font-size: 11px; color: #999999; text-align: center; margin: 0;">AEGIS Seguridad - Notificación Automática de Sistema</p>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: '"AEGIS Seguridad" <no-reply@unemi.edu.ec>', // Ajusta este email si usas otro
      to: email,
      subject: `🔒 Código de Recuperación: ${pin}`,
      html: html
    });
    console.log(`📩 Código PIN de recuperación enviado a ${email}`);
  } catch (error) {
    console.error("❌ Error enviando correo de PIN:", error);
  }
};