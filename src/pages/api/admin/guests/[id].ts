import type { APIRoute } from 'astro';
import { requireAuth } from '../../../../lib/auth';
import prisma from '../../../../lib/prisma';
import { getWeddingSiteForUser } from '../../../../lib/wedding-site-access';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeName(value: string) {
  return value
    .trim()
    .replace(/\s+/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function isValidGuest(data: Record<string, unknown>) {
  return (
    typeof data.firstName === 'string' &&
    data.firstName.trim().length > 0 &&
    data.firstName.trim().length <= 100 &&
    typeof data.lastName === 'string' &&
    data.lastName.trim().length > 0 &&
    data.lastName.trim().length <= 100 &&
    Number.isInteger(data.maxAdults) &&
    (data.maxAdults as number) >= 0 &&
    (data.maxAdults as number) <= 100 &&
    Number.isInteger(data.maxChildren) &&
    (data.maxChildren as number) >= 0 &&
    (data.maxChildren as number) <= 100 &&
    (data.maxAdults as number) + (data.maxChildren as number) > 0 &&
    (data.dietaryRestrictions === undefined ||
      (typeof data.dietaryRestrictions === 'string' &&
        data.dietaryRestrictions.length <= 1000))
  );
}

export const PATCH: APIRoute = async (context) => {
  try {
    const session = await requireAuth(context);
    const site = await getWeddingSiteForUser(session.userId);
    if (!site) return json({ error: 'Wedding site not found' }, 404);

    const id = context.params.id;
    let data: unknown;
    try {
      data = await context.request.json();
    } catch {
      return json({ error: 'Invalid request body' }, 400);
    }
    if (!id || !isRecord(data) || !isValidGuest(data)) {
      return json({ error: 'Invalid guest details' }, 400);
    }

    const existing = await prisma.weddingGuest.findFirst({
      where: { id, siteId: site.id },
      select: { id: true, attendingAdults: true, attendingChildren: true },
    });
    if (!existing) return json({ error: 'Guest not found' }, 404);
    if (
      (existing.attendingAdults ?? 0) > (data.maxAdults as number) ||
      (existing.attendingChildren ?? 0) > (data.maxChildren as number)
    ) {
      return json(
        { error: 'Guest limits cannot be lower than their submitted response' },
        400,
      );
    }

    const firstName = (data.firstName as string).trim().replace(/\s+/g, ' ');
    const lastName = (data.lastName as string).trim().replace(/\s+/g, ' ');
    const others = await prisma.weddingGuest.findMany({
      where: { siteId: site.id, id: { not: id } },
      select: { firstName: true, lastName: true },
    });
    if (
      others.some(
        (guest) =>
          normalizeName(guest.firstName) === normalizeName(firstName) &&
          normalizeName(guest.lastName) === normalizeName(lastName),
      )
    ) {
      return json({ error: 'A guest with that name already exists' }, 409);
    }

    const guest = await prisma.weddingGuest.update({
      where: { id },
      data: {
        firstName,
        lastName,
        maxAdults: data.maxAdults as number,
        maxChildren: data.maxChildren as number,
        dietaryRestrictions:
          typeof data.dietaryRestrictions === 'string'
            ? data.dietaryRestrictions.trim() || null
            : null,
      },
    });
    return json({ guest });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return json({ error: error.message }, 401);
    }
    console.error('Failed to update wedding guest:', error);
    return json({ error: 'Failed to update wedding guest' }, 500);
  }
};

export const DELETE: APIRoute = async (context) => {
  try {
    const session = await requireAuth(context);
    const site = await getWeddingSiteForUser(session.userId);
    if (!site) return json({ error: 'Wedding site not found' }, 404);

    const id = context.params.id;
    if (!id) return json({ error: 'Guest id is required' }, 400);
    const result = await prisma.weddingGuest.deleteMany({
      where: { id, siteId: site.id },
    });
    if (result.count === 0) return json({ error: 'Guest not found' }, 404);
    return json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return json({ error: error.message }, 401);
    }
    console.error('Failed to delete wedding guest:', error);
    return json({ error: 'Failed to delete wedding guest' }, 500);
  }
};
