export const ADMIN_INVITATION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export async function createInvitationToken(): Promise<{
  token: string;
  tokenHash: string;
}> {
  const token = Array.from(
    crypto.getRandomValues(new Uint8Array(32)),
    (byte) => byte.toString(16).padStart(2, '0'),
  ).join('');

  return { token, tokenHash: await hashInvitationToken(token) };
}

export async function hashInvitationToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(token),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
}
