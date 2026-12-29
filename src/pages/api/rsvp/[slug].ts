import type { APIRoute } from 'astro';
import prisma from '../../../lib/prisma';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const normalizeName = (value: string) =>
  value
    .trim()
    .replace(/\s+/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase();

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const POST: APIRoute = async ({ params, request }) => {
  try {
    const slug = params.slug;
    if (!slug) return json({ error: 'Slug is required' }, 400);

    const weddingSite = await prisma.weddingSite.findUnique({
      where: { slug },
      select: { id: true, isPublished: true },
    });
    if (!weddingSite?.isPublished) {
      return json({ error: 'Wedding site not found' }, 404);
    }

    let data: unknown;
    try {
      data = await request.json();
    } catch {
      return json({ error: 'Invalid request body' }, 400);
    }
    if (!isRecord(data)) return json({ error: 'Invalid request body' }, 400);

    const firstName =
      typeof data.firstName === 'string' ? data.firstName.trim() : '';
    const lastName =
      typeof data.lastName === 'string' ? data.lastName.trim() : '';
    if (
      !firstName ||
      !lastName ||
      firstName.length > 100 ||
      lastName.length > 100
    ) {
      return json({ error: 'First name and surname are required' }, 400);
    }

    const candidates = await prisma.weddingGuest.findMany({
      where: { siteId: weddingSite.id },
    });
    const matches = candidates.filter(
      (guest) =>
        normalizeName(guest.firstName) === normalizeName(firstName) &&
        normalizeName(guest.lastName) === normalizeName(lastName),
    );

    if (matches.length === 0) {
      return json({ error: 'GUEST_NOT_FOUND' }, 404);
    }
    if (matches.length > 1) {
      return json({ error: 'GUEST_NAME_AMBIGUOUS' }, 409);
    }

    const guest = matches[0];
    if (data.action === 'lookup') {
      return json({
        guest: {
          id: guest.id,
          firstName: guest.firstName,
          lastName: guest.lastName,
          maxAdults: guest.maxAdults,
          maxChildren: guest.maxChildren,
          attending: guest.attending,
          attendingAdults: guest.attendingAdults,
          attendingChildren: guest.attendingChildren,
          dietaryRestrictions: guest.dietaryRestrictions,
          email: guest.email,
          message: guest.message,
          respondedAt: guest.respondedAt,
        },
      });
    }

    if (data.action !== 'respond') {
      return json({ error: 'Invalid RSVP action' }, 400);
    }

    if (data.guestId !== guest.id) {
      return json({ error: 'Invalid RSVP response' }, 400);
    }

    if (data.attending === false) {
      const updatedGuest = await prisma.weddingGuest.update({
        where: { id: guest.id },
        data: {
          attendingAdults: 0,
          attendingChildren: 0,
          attending: false,
          dietaryRestrictions: null,
          respondedAt: new Date(),
        },
        select: { respondedAt: true },
      });

      return json({ success: true, respondedAt: updatedGuest.respondedAt });
    }

    const adults = data.adults;
    const children = data.children;
    const dietaryRestrictions =
      typeof data.dietaryRestrictions === 'string'
        ? data.dietaryRestrictions.trim()
        : '';
    const email = typeof data.email === 'string' ? data.email.trim() : '';
    const message = typeof data.message === 'string' ? data.message.trim() : '';
    if (
      !Number.isInteger(adults) ||
      !Number.isInteger(children) ||
      (adults as number) < 0 ||
      (children as number) < 0 ||
      (adults as number) > guest.maxAdults ||
      (children as number) > guest.maxChildren ||
      (data.attending === true && (adults as number) + (children as number) === 0) ||
      dietaryRestrictions.length > 1000 ||
      email.length > 254 ||
      message.length > 2000 ||
      (email !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    ) {
      return json({ error: 'Invalid RSVP response' }, 400);
    }

    const updatedGuest = await prisma.weddingGuest.update({
      where: { id: guest.id },
      data: {
        attendingAdults: adults as number,
        attendingChildren: children as number,
        attending: (adults as number) + (children as number) > 0,
        email: email || null,
        dietaryRestrictions: dietaryRestrictions || null,
        message: message || null,
        respondedAt: new Date(),
      },
      select: { respondedAt: true },
    });

    return json({ success: true, respondedAt: updatedGuest.respondedAt });
  } catch (error) {
    console.error('RSVP submission error:', error);
    return json({ error: 'Failed to submit RSVP' }, 500);
  }
};
