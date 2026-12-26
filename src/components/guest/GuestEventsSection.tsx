import { MapPin, Calendar, Clock } from 'lucide-react';
import { useGuestLanguage } from './GuestLanguageContext';

interface Event {
  id: string;
  title: string;
  date: Date | string;
  time: string;
  location: string;
  address: string;
}

interface EventsSectionProps {
  events: Event[];
  primaryColor?: string;
  secondaryColor?: string;
  headingFont?: string;
  bodyFont?: string;
}

export function GuestEventsSection({
  events,
  primaryColor = '#e4b6c6',
  secondaryColor = '#d4a5a5',
  headingFont = 'Playfair Display',
  bodyFont = 'Lato',
}: EventsSectionProps) {
  const { language, copy } = useGuestLanguage();

  if (!events || events.length === 0) return null;

  const formatDate = (date: Date | string) => {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString(language === 'es' ? 'es-ES' : 'en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <section
      className="py-16 px-4 sm:py-16"
      style={{
        backgroundColor: `${primaryColor}08`,
        fontFamily: bodyFont,
      }}
    >
      <div className="max-w-4xl mx-auto">
        <h2
          className="text-3xl sm:text-4xl md:text-5xl font-bold text-center mb-12 sm:mb-16"
          style={{
            fontFamily: headingFont,
            color: '#333',
          }}
        >
          {copy.whenWhere}
        </h2>

        <div>
          {events.map((event, index) => (
            <article
              key={event.id || index}
              className="grid gap-5 border-b py-7 last:border-b-0 sm:grid-cols-[minmax(180px,0.8fr)_1.2fr] sm:gap-10 sm:py-9"
              style={{ borderColor: `${secondaryColor}80` }}
            >
              <div>
                <h3
                  className="text-2xl font-medium sm:text-3xl"
                  style={{
                    fontFamily: headingFont,
                    color: secondaryColor,
                  }}
                >
                  {event.title}
                </h3>
              </div>

              <div className="space-y-3 text-gray-700">
                <p className="flex items-start gap-3">
                  <Calendar
                    className="mt-1 h-4 w-4 shrink-0"
                    style={{ color: primaryColor }}
                  />
                  <span>{formatDate(event.date)}</span>
                </p>
                <p className="flex items-start gap-3">
                  <Clock
                    className="mt-1 h-4 w-4 shrink-0"
                    style={{ color: primaryColor }}
                  />
                  <span>{event.time}</span>
                </p>
                <p className="flex items-start gap-3">
                  <MapPin
                    className="mt-1 h-4 w-4 shrink-0"
                    style={{ color: primaryColor }}
                  />
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.address || event.location)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline-offset-4 hover:underline"
                  >
                    {event.location}
                  </a>
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
