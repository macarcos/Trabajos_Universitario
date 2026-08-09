import type { Request, Response, NextFunction } from 'express';
import { createHmac, timingSafeEqual } from 'crypto';

export type AuthPayload = {
  userId: number;
  tipo_persona: string;
  usuario: string;
};

type JwtBody = AuthPayload & { iat: number; exp: number };

declare global {
  namespace Express {
    interface Request {
      auth?: AuthPayload;
    }
  }
}

const JWT_SECRET =
  process.env.JWT_SECRET || 'unemi-dev-cambiar-JWT_SECRET-en-produccion';

const JWT_TTL_SEC = 12 * 3600;

function b64url(data: string): string {
  return Buffer.from(data, 'utf8')
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function b64urlDecode(segment: string): string {
  const pad = 4 - (segment.length % 4);
  const b64 = segment.replace(/-/g, '+').replace(/_/g, '/') + (pad < 4 ? '='.repeat(pad) : '');
  return Buffer.from(b64, 'base64').toString('utf8');
}

function signJwt(payload: JwtBody): string {
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64url(JSON.stringify(payload));
  const data = `${header}.${body}`;
  const sig = createHmac('sha256', JWT_SECRET)
    .update(data)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `${data}.${sig}`;
}

function b64urlToBuf(segment: string): Buffer {
  const pad = 4 - (segment.length % 4);
  const b64 =
    segment.replace(/-/g, '+').replace(/_/g, '/') +
    (pad < 4 ? '='.repeat(pad) : '');
  return Buffer.from(b64, 'base64');
}

function verifyJwt(token: string): JwtBody | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [h, p, s] = parts;
  const data = `${h}.${p}`;
  const expected = createHmac('sha256', JWT_SECRET)
    .update(data)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  try {
    const a = b64urlToBuf(s);
    const b = b64urlToBuf(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  let parsed: JwtBody;
  try {
    parsed = JSON.parse(b64urlDecode(p)) as JwtBody;
  } catch {
    return null;
  }
  if (typeof parsed.exp !== 'number' || Date.now() / 1000 > parsed.exp) return null;
  return parsed;
}

export function signAuthToken(payload: {
  id: number;
  tipo_persona: string;
  usuario: string;
}): string {
  const now = Math.floor(Date.now() / 1000);
  return signJwt({
    userId: payload.id,
    tipo_persona: payload.tipo_persona,
    usuario: payload.usuario,
    iat: now,
    exp: now + JWT_TTL_SEC,
  });
}

export function authenticateToken(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  const token =
    authHeader && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : null;

  if (!token) {
    res.status(401).json({ error: 'Token de autenticación requerido' });
    return;
  }

  const decoded = verifyJwt(token);
  if (!decoded) {
    res.status(403).json({ error: 'Token inválido o expirado' });
    return;
  }

  req.auth = {
    userId: Number(decoded.userId),
    tipo_persona: String(decoded.tipo_persona),
    usuario: String(decoded.usuario),
  };
  next();
}

export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.auth || req.auth.tipo_persona !== 'Admin') {
    res.status(403).json({ error: 'Solo administradores pueden acceder' });
    return;
  }
  next();
}

export function requireSelfOrAdmin(paramName = 'id') {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.auth) {
      res.status(401).json({ error: 'No autenticado' });
      return;
    }
    const id = Number(req.params[paramName]);
    if (req.auth.tipo_persona === 'Admin' || req.auth.userId === id) {
      next();
      return;
    }
    res.status(403).json({ error: 'No autorizado para este recurso' });
  };
}

export function requireCambiarPassBody(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.auth) {
    res.status(401).json({ error: 'No autenticado' });
    return;
  }
  const usuario_id = Number((req.body as { usuario_id?: number }).usuario_id);
  if (req.auth.tipo_persona === 'Admin' || req.auth.userId === usuario_id) {
    next();
    return;
  }
  res.status(403).json({ error: 'No autorizado' });
}

export function requireNotifOwner(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.auth) {
    res.status(401).json({ error: 'No autenticado' });
    return;
  }
  const id = Number(req.params.id);
  if (req.auth.tipo_persona === 'Admin' || req.auth.userId === id) {
    next();
    return;
  }
  res.status(403).json({ error: 'No autorizado' });
}
