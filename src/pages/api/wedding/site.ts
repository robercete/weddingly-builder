import type { APIRoute } from 'astro';
import { requireAuth } from '../../../lib/auth';
import prisma from '../../../lib/prisma';
import { getWeddingSiteForUser } from '../../../lib/wedding-site-access';

interface EventData {
  title: string;
  titleEn?: string;
  date: string | Date;
  time: string;
  location: string;
  locationEn?: string;
  address: string;
}

interface GuideSectionData {
  title: string;
  titleEn?: string;
  content?: string;
  contentEn?: string;
  imageUrl?: string;
}

interface ScheduleItemData {
  time: string;
  title: string;
  titleEn?: string;
  description?: string;
  descriptionEn?: string;
}

const weddingSiteIncludes = {
  events: { orderBy: { order: 'asc' as const } },
  scheduleItems: { orderBy: { order: 'asc' as const } },
  guideSections: { orderBy: { order: 'asc' as const } },
};

export const GET: APIRoute = async (context) => {
  try {
    const session = await requireAuth(context);

    const weddingSite = await getWeddingSiteForUser(session.userId);
    const siteWithSections = weddingSite
      ? await prisma.weddingSite.findUnique({
          where: { id: weddingSite.id },
          include: weddingSiteIncludes,
        })
      : null;

    return new Response(
      JSON.stringify({
        weddingSite: siteWithSections,
        canManageAdmins: !weddingSite || weddingSite.userId === session.userId,
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unauthorized';
    return new Response(JSON.stringify({ error: message }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const POST: APIRoute = async (context) => {
  try {
    const session = await requireAuth(context);
    const data = await context.request.json();

    // Check if site exists
    const existingSite = await getWeddingSiteForUser(session.userId);

    const { events, guideSections, scheduleItems, ...siteData } = data;
    const normalizedBorderWidth =
      typeof siteData.envelopeBorderWidth === 'number' &&
      Number.isFinite(siteData.envelopeBorderWidth)
        ? Math.max(0, Math.min(48, Math.round(siteData.envelopeBorderWidth)))
        : undefined;
    const normalizedSiteData = {
      ...siteData,
      ...(normalizedBorderWidth !== undefined
        ? { envelopeBorderWidth: normalizedBorderWidth }
        : {}),
      weddingDate: siteData.weddingDate
        ? new Date(siteData.weddingDate)
        : null,
      eventDate: siteData.eventDate
        ? new Date(siteData.eventDate)
        : null,
      eventLocation: siteData.eventLocation?.trim() || null,
      eventLocationEn: siteData.eventLocationEn?.trim() || null,
      eventAddress: siteData.eventAddress?.trim() || null,
    };

    let weddingSite: Awaited<
      ReturnType<typeof prisma.weddingSite.create>
    > | null = null;

    if (existingSite) {
      // Update existing site
      weddingSite = await prisma.weddingSite.update({
        where: { id: existingSite.id },
        data: normalizedSiteData,
        include: weddingSiteIncludes,
      });
    } else {
      // Create new site
      weddingSite = await prisma.weddingSite.create({
        data: {
          userId: session.userId,
          slug: siteData.slug || `wedding-${Date.now()}`,
          ...normalizedSiteData,
        },
        include: weddingSiteIncludes,
      });
    }

    if (!weddingSite) {
      throw new Error('Failed to save wedding site');
    }

    const siteId = weddingSite.id;
    await prisma.$transaction(async (transaction) => {
      if (events) {
        await transaction.event.deleteMany({ where: { siteId } });
        if (events.length > 0) {
          await transaction.event.createMany({
            data: events.map((event: EventData, index: number) => ({
              siteId,
              title: event.title,
              titleEn: event.titleEn?.trim() || null,
              date: new Date(event.date),
              time: event.time,
              location: event.location,
              locationEn: event.locationEn?.trim() || null,
              address: event.address,
              order: index,
            })),
          });
        }
      }

      if (guideSections) {
        await transaction.guideSection.deleteMany({
          where: { siteId },
        });
        if (guideSections.length > 0) {
          await transaction.guideSection.createMany({
            data: guideSections.map(
              (section: GuideSectionData, index: number) => ({
                siteId,
                title: section.title,
                titleEn: section.titleEn?.trim() || null,
                content: section.content?.trim() || null,
                contentEn: section.contentEn?.trim() || null,
                imageUrl: section.imageUrl?.trim() || null,
                order: index,
              }),
            ),
          });
        }
      }

      if (scheduleItems) {
        await transaction.weddingScheduleItem.deleteMany({
          where: { siteId },
        });
        if (scheduleItems.length > 0) {
          await transaction.weddingScheduleItem.createMany({
            data: scheduleItems.map(
              (item: ScheduleItemData, index: number) => ({
                siteId,
                time: item.time,
                title: item.title,
                titleEn: item.titleEn?.trim() || null,
                description: item.description?.trim() || null,
                descriptionEn: item.descriptionEn?.trim() || null,
                order: index,
              }),
            ),
          });
        }
      }
    });

    weddingSite = await prisma.weddingSite.findUnique({
      where: { id: siteId },
      include: weddingSiteIncludes,
    });

    return new Response(JSON.stringify({ weddingSite }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Failed to save wedding site';
    console.error('Wedding site save error:', error);
    return new Response(
      JSON.stringify({
        error: message,
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  }
};
