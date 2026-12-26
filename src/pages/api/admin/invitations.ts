import type { APIRoute } from 'astro';
import {
  ADMIN_INVITATION_MAX_AGE_MS,
  createInvitationToken,
} from '../../../lib/admin-invitations';
import { requireAuth } from '../../../lib/auth';
import prisma from '../../../lib/prisma';
import { getWeddingSiteForUser } from '../../../lib/wedding-site-access';
import { z } from 'zod';

const emailSchema = z.string().email();

export const POST: APIRoute = async (context) => {
  try {
    const session = await requireAuth(context);
    const body = await context.request.json();
    const email =
      typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (!emailSchema.safeParse(email).success) {
      return new Response(
        JSON.stringify({ error: 'Enter a valid email address' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        },
      );
    }

    const weddingSite = await getWeddingSiteForUser(session.userId);

    if (!weddingSite) {
      return new Response(
        JSON.stringify({
          error: 'Save your wedding website before inviting an administrator',
        }),
        {
          status: 409,
          headers: { 'Content-Type': 'application/json' },
        },
      );
    }
    if (weddingSite.userId !== session.userId) {
      return new Response(
        JSON.stringify({
          error: 'Only the wedding website owner can invite administrators',
        }),
        {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        },
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      return new Response(
        JSON.stringify({ error: 'This email already has an account' }),
        {
          status: 409,
          headers: { 'Content-Type': 'application/json' },
        },
      );
    }

    const { token, tokenHash } = await createInvitationToken();
    const expiresAt = new Date(Date.now() + ADMIN_INVITATION_MAX_AGE_MS);

    await prisma.$transaction(async (transaction) => {
      await transaction.adminInvitation.deleteMany({
        where: {
          siteId: weddingSite.id,
          email,
          acceptedAt: null,
        },
      });
      await transaction.adminInvitation.create({
        data: {
          email,
          tokenHash,
          siteId: weddingSite.id,
          createdByUserId: session.userId,
          expiresAt,
        },
      });
    });

    const invitationUrl = new URL('/accept-invitation', context.url);
    invitationUrl.searchParams.set('token', token);

    return new Response(
      JSON.stringify({ invitationUrl: invitationUrl.toString(), expiresAt }),
      {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Could not create invitation';
    const status = message === 'Unauthorized' ? 401 : 500;
    if (status === 500) console.error('Admin invitation error:', error);

    return new Response(JSON.stringify({ error: message }), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
