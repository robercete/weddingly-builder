import { CalendarDays, MapPin } from 'lucide-react';
import { useGuestLanguage } from './GuestLanguageContext';
import { PLUM } from './theme';

interface Event {
  id: string;
  title: string;
  date: Date | string;
  time: string;
  location: string;
  address: string;
  description?: string | null;
}

interface ProgramItem {
  id: string;
  title: string;
  time: string;
  description?: string | null;
}

interface EventsSectionProps {
  events: Event[];
  scheduleItems?: ProgramItem[];
  date?: Date | string;
  location?: string;
  address?: string;
  primaryColor?: string;
  secondaryColor?: string;
  headingFont?: string;
  bodyFont?: string;
}

export function GuestEventsSection({
  events,
  scheduleItems,
  date,
  location,
  address,
  primaryColor = PLUM,
  secondaryColor = PLUM,
  headingFont = 'Playfair Display',
  bodyFont = 'Lato',
}: EventsSectionProps) {
  const { language, copy } = useGuestLanguage();

  const formatDate = (date: Date | string) => {
    const parsedDate = typeof date === 'string' ? new Date(date) : date;
    const d = new Date(
      Date.UTC(
        parsedDate.getUTCFullYear(),
        parsedDate.getUTCMonth(),
        parsedDate.getUTCDate(),
        12,
      ),
    );
    const formatted = d.toLocaleDateString(
      language === 'es' ? 'es-ES' : 'en-US',
      {
        timeZone: 'UTC',
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      },
    );
    return formatted.replace(/^./, (letter) => letter.toLocaleUpperCase());
  };

  const headingEvent =
    events.find((event) => /ceremoni/i.test(event.title)) || events[0];
  const displayDate = date || headingEvent?.date;
  const displayLocation = location || headingEvent?.location;
  const displayAddress = address || headingEvent?.address || displayLocation;
  const normalizeTitle = (title: string) =>
    title
      .trim()
      .toLocaleLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  const matchedScheduleItems = new Set<string>();
  const eventItems = events.map((event) => {
    const matchingScheduleItem = scheduleItems?.find(
      (item) => normalizeTitle(item.title) === normalizeTitle(event.title),
    );
    if (matchingScheduleItem) {
      matchedScheduleItems.add(matchingScheduleItem.id);
    }
    return {
      id: matchingScheduleItem?.id || event.id,
      title: matchingScheduleItem?.title || event.title,
      time: matchingScheduleItem?.time || event.time,
      description:
        matchingScheduleItem?.description ??
        (event.location === displayLocation ? null : event.location),
    };
  });
  const items = [
    ...eventItems,
    ...(scheduleItems || []).filter(
      (item) => !matchedScheduleItems.has(item.id),
    ),
  ];

  if (items.length === 0 && !displayDate && !displayLocation) {
    return null;
  }

  return (
    <section
      className="py-16 px-4 sm:py-16"
      style={{ fontFamily: bodyFont }}
    >
      <div className="max-w-4xl mx-auto">
        <h2
          className="text-3xl sm:text-4xl md:text-5xl font-bold text-center mb-12 sm:mb-16"
          style={{
            fontFamily: headingFont,
            color: PLUM,
          }}
        >
          {copy.whenWhere}
        </h2>

        {(displayDate || displayLocation) && (
          <div className="mb-8 flex flex-col items-center justify-center gap-3 text-center text-base sm:mb-10 sm:flex-row sm:gap-8 sm:text-lg">
            {displayDate && (
              <p className="flex items-center gap-2" style={{ color: PLUM }}>
                <CalendarDays className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{formatDate(displayDate)}</span>
              </p>
            )}
            {displayLocation && (
              <p className="flex items-center gap-2" style={{ color: PLUM }}>
                <MapPin className="h-5 w-5 shrink-0" aria-hidden="true" />
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(displayAddress || displayLocation)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline-offset-4 hover:underline"
                >
                  {displayLocation}
                </a>
              </p>
            )}
          </div>
        )}

        <div>
          {items.map((item, index) => (
            <article
              key={item.id || index}
              className="grid gap-3 border-b py-6 last:border-b-0 sm:grid-cols-[minmax(180px,0.8fr)_1.2fr] sm:gap-10 sm:py-8"
              style={{ borderColor: `${secondaryColor}80` }}
            >
              <h3
                className="text-xl font-medium sm:text-2xl"
                style={{
                  fontFamily: headingFont,
                  color: secondaryColor,
                }}
              >
                {item.title}
              </h3>
              <div className="space-y-1 text-gray-700">
                <p className="italic" style={{ color: primaryColor }}>
                  {item.time}
                </p>
                {item.description?.trim() && (
                  <p className="whitespace-pre-wrap italic leading-relaxed">
                    {item.description}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
