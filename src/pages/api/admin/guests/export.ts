import type { APIRoute } from 'astro';
import { requireAuth } from '../../../../lib/auth';
import prisma from '../../../../lib/prisma';
import { getWeddingSiteForUser } from '../../../../lib/wedding-site-access';

function escapeCsv(value: string | number) {
  let cell = String(value);
  if (/^[\t\r\n ]*[=+\-@]/.test(cell)) cell = `'${cell}`;
  return `"${cell.replace(/"/g, '""')}"`;
}

export const GET: APIRoute = async (context) => {
  try {
    const session = await requireAuth(context);
    const weddingSite = await getWeddingSiteForUser(session.userId);
    if (!weddingSite) {
      return new Response(JSON.stringify({ error: 'Wedding site not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const guests = await prisma.weddingGuest.findMany({
      where: { siteId: weddingSite.id },
      orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
    });

    const headers = [
      'Nombre',
      'Primer apellido',
      'Pases máximos adultos',
      'Pases máximos niños',
      'Respuesta',
      'Adultos confirmados',
      'Niños confirmados',
      'Restricciones alimentarias',
      'Correo',
      'Mensaje',
      'Fecha de respuesta',
    ];
    const rows = guests.map((guest) => [
      guest.firstName,
      guest.lastName,
      guest.maxAdults,
      guest.maxChildren,
      guest.respondedAt
        ? guest.attending
          ? 'Asiste'
          : 'No asiste'
        : 'Pendiente',
      guest.attendingAdults ?? '',
      guest.attendingChildren ?? '',
      guest.dietaryRestrictions ?? '',
      guest.email ?? '',
      guest.message ?? '',
      guest.respondedAt?.toISOString() ?? '',
    ]);

    const csv = `\uFEFF${[headers, ...rows]
      .map((row) => row.map(escapeCsv).join(','))
      .join('\r\n')}`;
    const safeSlug = weddingSite.slug.replace(/[^a-zA-Z0-9-]/g, '-');

    return new Response(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="invitados-${safeSlug}.csv"`,
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    console.error('Failed to export wedding guests:', error);
    return new Response(JSON.stringify({ error: 'Failed to export wedding guests' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
