import type { APIRoute } from 'astro';
import { requireAuth } from '../../../lib/auth';
import prisma from '../../../lib/prisma';
import { getWeddingSiteForUser } from '../../../lib/wedding-site-access';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

async function getSiteId(userId: string) {
  const site = await getWeddingSiteForUser(userId);
  return site?.id ?? null;
}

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

async function hasDuplicate(
  siteId: string,
  firstName: string,
  lastName: string,
) {
  const duplicates = await prisma.weddingGuest.findMany({
    where: { siteId },
    select: { id: true, firstName: true, lastName: true },
  });
  return duplicates.some(
    (guest) =>
      normalizeName(guest.firstName) === normalizeName(firstName) &&
      normalizeName(guest.lastName) === normalizeName(lastName),
  );
}

export const GET: APIRoute = async (context) => {
  try {
    const session = await requireAuth(context);
    const siteId = await getSiteId(session.userId);
    if (!siteId) return json({ guests: [] });

    const guests = await prisma.weddingGuest.findMany({
      where: { siteId },
      orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
    });
    return json({ guests });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return json({ error: error.message }, 401);
    }
    console.error('Failed to load wedding guests:', error);
    return json({ error: 'Failed to load wedding guests' }, 500);
  }
};

export const POST: APIRoute = async (context) => {
  try {
    const session = await requireAuth(context);
    const siteId = await getSiteId(session.userId);
    if (!siteId) return json({ error: 'Wedding site not found' }, 404);

    let data: unknown;
    try {
      data = await context.request.json();
    } catch {
      return json({ error: 'Invalid request body' }, 400);
    }
    if (!isRecord(data) || !isValidGuest(data)) {
      return json({ error: 'Invalid guest details' }, 400);
    }

    const firstName = (data.firstName as string).trim().replace(/\s+/g, ' ');
    const lastName = (data.lastName as string).trim().replace(/\s+/g, ' ');
    if (await hasDuplicate(siteId, firstName, lastName)) {
      return json({ error: 'A guest with that name already exists' }, 409);
    }

    const guest = await prisma.weddingGuest.create({
      data: {
        siteId,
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
    return json({ guest }, 201);
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return json({ error: error.message }, 401);
    }
    console.error('Failed to create wedding guest:', error);
    return json({ error: 'Failed to create wedding guest' }, 500);
  }
};
