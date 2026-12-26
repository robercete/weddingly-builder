import type { APIContext } from 'astro';
import prisma from './prisma';

export interface Session {
  userId: string;
  email: string;
}

interface SessionPayload extends Session {
  expiresAt: number;
}

export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

async function getSessionSigningKey(): Promise<CryptoKey> {
  const secret = import.meta.env.SESSION_SECRET;
  const secretBytes = new TextEncoder().encode(secret ?? '');

  if (secretBytes.length < 32) {
    throw new Error('SESSION_SECRET must be set to at least 32 bytes.');
  }

  return crypto.subtle.importKey(
    'raw',
    secretBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

function encodeBase64Url(data: Uint8Array): string {
  return btoa(String.fromCharCode(...data))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function decodeBase64Url(value: string): ArrayBuffer {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new Error('Invalid base64url value');
  }

  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  const decoded = Uint8Array.from(atob(padded), (character) =>
    character.charCodeAt(0),
  );
  const bytes = new Uint8Array(decoded.length);
  bytes.set(decoded);
  return bytes.buffer;
}

function isSessionPayload(value: unknown): value is SessionPayload {
  return (
    typeof value === 'object' &&
    value !== null &&
    'userId' in value &&
    typeof value.userId === 'string' &&
    value.userId.length > 0 &&
    'email' in value &&
    typeof value.email === 'string' &&
    value.email.length > 0 &&
    'expiresAt' in value &&
    typeof value.expiresAt === 'number' &&
    Number.isFinite(value.expiresAt)
  );
}

export async function hashPassword(
  password: string,
): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  const passwordHash = await hashPassword(password);
  return passwordHash === hash;
}

export async function createSession(
  userId: string,
  email: string,
): Promise<string> {
  const payload: SessionPayload = {
    userId,
    email,
    expiresAt: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  };
  const encodedPayload = encodeBase64Url(
    new TextEncoder().encode(JSON.stringify(payload)),
  );
  const signingKey = await getSessionSigningKey();
  const signature = await crypto.subtle.sign(
    'HMAC',
    signingKey,
    new TextEncoder().encode(encodedPayload),
  );

  return `${encodedPayload}.${encodeBase64Url(new Uint8Array(signature))}`;
}

export async function getSession(
  context: APIContext,
): Promise<Session | null> {
  const sessionCookie = context.cookies.get('session')?.value;
  if (!sessionCookie) return null;

  const [encodedPayload, encodedSignature, ...extraParts] =
    sessionCookie.split('.');
  if (!encodedPayload || !encodedSignature || extraParts.length > 0) {
    return null;
  }

  let payloadBytes: ArrayBuffer;
  let signature: ArrayBuffer;
  try {
    payloadBytes = decodeBase64Url(encodedPayload);
    signature = decodeBase64Url(encodedSignature);
  } catch {
    return null;
  }

  const signingKey = await getSessionSigningKey();
  const isValid = await crypto.subtle.verify(
    'HMAC',
    signingKey,
    signature,
    new TextEncoder().encode(encodedPayload),
  );

  if (!isValid) return null;

  let payload: unknown;
  try {
    payload = JSON.parse(new TextDecoder().decode(payloadBytes));
  } catch {
    return null;
  }

  if (!isSessionPayload(payload) || payload.expiresAt <= Date.now()) {
    return null;
  }

  return { userId: payload.userId, email: payload.email };
}

export async function requireAuth(
  context: APIContext,
): Promise<Session> {
  const session = await getSession(context);
  if (!session) {
    throw new Error('Unauthorized');
  }
  return session;
}

export async function login(
  email: string,
  password: string,
): Promise<{ userId: string; email: string } | null> {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) return null;

  const isValid = await verifyPassword(password, user.password);
  if (!isValid) return null;

  return { userId: user.id, email: user.email };
}
