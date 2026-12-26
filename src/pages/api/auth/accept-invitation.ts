import type { APIRoute } from 'astro';
import { hashInvitationToken } from '../../../lib/admin-invitations';
import {
  createSession,
  hashPassword,
  SESSION_MAX_AGE_SECONDS,
} from '../../../lib/auth';
import prisma from '../../../lib/prisma';

class InvitationError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    const body = await request.json();
    const token = typeof body?.token === 'string' ? body.token : '';
    const password =
      typeof body?.password === 'string' ? body.password : '';

    if (!/^[a-f0-9]{64}$/.test(token)) {
      return new Response(
        JSON.stringify({ error: 'Invalid invitation link' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        },
      );
    }

    if (password.length < 12 || password.length > 256) {
      return new Response(
        JSON.stringify({
          error: 'Password must be between 12 and 256 characters',
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        },
      );
    }

    const tokenHash = await hashInvitationToken(token);
    const passwordHash = await hashPassword(password);
    const user = await prisma.$transaction(async (transaction) => {
      const invitation = await transaction.adminInvitation.findUnique({
        where: { tokenHash },
      });

      if (!invitation) {
        throw new InvitationError('Invalid invitation link', 400);
      }
      if (invitation.acceptedAt || invitation.expiresAt <= new Date()) {
        throw new InvitationError(
          'This invitation has expired or was already used',
          410,
        );
      }

      const existingUser = await transaction.user.findUnique({
        where: { email: invitation.email },
        select: { id: true },
      });
      if (existingUser) {
        throw new InvitationError('An account already exists for this email', 409);
      }

      const claim = await transaction.adminInvitation.updateMany({
        where: {
          id: invitation.id,
          acceptedAt: null,
          expiresAt: { gt: new Date() },
        },
        data: { acceptedAt: new Date() },
      });
      if (claim.count !== 1) {
        throw new InvitationError(
          'This invitation has expired or was already used',
          410,
        );
      }

      return transaction.user.create({
        data: {
          email: invitation.email,
          password: passwordHash,
          weddingSiteAccess: {
            create: { siteId: invitation.siteId },
          },
        },
      });
    });

    const sessionToken = await createSession(user.id, user.email);
    cookies.set('session', sessionToken, {
      path: '/',
      httpOnly: true,
      secure: import.meta.env.PROD,
      sameSite: 'lax',
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Could not accept invitation';
    const status = error instanceof InvitationError ? error.status : 500;
    if (status === 500) console.error('Invitation acceptance error:', error);

    return new Response(JSON.stringify({ error: message }), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
