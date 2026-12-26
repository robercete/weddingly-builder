import { useEffect, useState } from 'react';
import { useGuestLanguage } from './GuestLanguageContext';

const WEDDING_TIME_ZONE = 'America/Mexico_City';

interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getCountdownTarget(
  date: Date | string | null | undefined,
  time?: string,
) {
  if (!date) return null;

  const weddingDate = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(weddingDate.getTime())) return null;

  const timeMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time || '00:00');
  if (!timeMatch) return null;

  const dateParts = new Intl.DateTimeFormat('en-US', {
    timeZone: WEDDING_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(weddingDate);
  const getPart = (parts: Intl.DateTimeFormatPart[], type: string) =>
    Number(parts.find((part) => part.type === type)?.value);

  const year = getPart(dateParts, 'year');
  const month = getPart(dateParts, 'month');
  const day = getPart(dateParts, 'day');
  const targetAsUtc = Date.UTC(
    year,
    month - 1,
    day,
    Number(timeMatch[1]),
    Number(timeMatch[2]),
  );

  // Resolve Puebla's local ceremony time for every visitor.
  const targetParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: WEDDING_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(targetAsUtc));
  const zonedAsUtc = Date.UTC(
    getPart(targetParts, 'year'),
    getPart(targetParts, 'month') - 1,
    getPart(targetParts, 'day'),
    getPart(targetParts, 'hour'),
    getPart(targetParts, 'minute'),
    getPart(targetParts, 'second'),
  );

  return targetAsUtc - (zonedAsUtc - targetAsUtc);
}

interface HeroSectionProps {
  brideName?: string;
  groomName?: string;
  weddingDate?: Date | string | null;
  countdownDate?: Date | string | null;
  countdownTime?: string;
  heroImageUrl?: string;
  primaryColor?: string;
  headingFont?: string;
  guestName?: string;
}

export function GuestHeroSection({
  brideName,
  groomName,
  weddingDate,
  countdownDate = weddingDate,
  countdownTime,
  heroImageUrl,
  primaryColor = '#e4b6c6',
  headingFont = 'Playfair Display',
  guestName,
}: HeroSectionProps) {
  const { language, copy } = useGuestLanguage();
  const [countdown, setCountdown] = useState<Countdown | null>(null);

  useEffect(() => {
    const target = getCountdownTarget(countdownDate, countdownTime);
    if (target === null) {
      setCountdown(null);
      return;
    }

    const updateCountdown = () => {
      const remainingSeconds = Math.max(
        0,
        Math.floor((target - Date.now()) / 1000),
      );

      setCountdown({
        days: Math.floor(remainingSeconds / 86400),
        hours: Math.floor((remainingSeconds % 86400) / 3600),
        minutes: Math.floor((remainingSeconds % 3600) / 60),
        seconds: remainingSeconds % 60,
      });

      if (target <= Date.now()) {
        window.clearInterval(interval);
      }
    };

    const interval = window.setInterval(updateCountdown, 1000);
    updateCountdown();

    return () => window.clearInterval(interval);
  }, [countdownDate, countdownTime]);

  const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return '';
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString(language === 'es' ? 'es-ES' : 'en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <section
      className="relative min-h-screen flex items-center justify-center text-white overflow-hidden"
      style={{
        backgroundImage: heroImageUrl
          ? `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url(${heroImageUrl})`
          : `linear-gradient(135deg, ${primaryColor} 0%, #ffffff 100%)`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="relative z-10 text-center px-4 py-16">
        <div className="max-w-4xl mx-auto">
          {/* Personalized Greeting */}
          {guestName && (
            <p
              className="text-lg sm:text-xl md:text-2xl font-light mb-4 tracking-wide"
              style={{
                textShadow: heroImageUrl
                  ? '1px 1px 2px rgba(0,0,0,0.5)'
                  : 'none',
                color: heroImageUrl ? '#ffffff' : '#666',
                fontFamily: headingFont,
              }}
            >
              {copy.dear} {guestName},
            </p>
          )}

          {/* Invitation Text */}
          <p
            className="text-base sm:text-lg md:text-xl font-light mb-6 tracking-wide"
            style={{
              textShadow: heroImageUrl
                ? '1px 1px 2px rgba(0,0,0,0.5)'
                : 'none',
              color: heroImageUrl ? '#ffffff' : '#666',
            }}
          >
            {copy.invitedToWedding}
          </p>

          <img
            src="/images/floral-heart-wreath.svg"
            alt=""
            aria-hidden="true"
            className="w-16 h-16 sm:w-20 sm:h-20 object-contain mx-auto mb-6"
            style={{
              filter: heroImageUrl ? 'brightness(0) invert(1)' : undefined,
            }}
          />

          {/* Names */}
          <h1
            className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-bold mb-6 drop-shadow-lg"
            style={{
              fontFamily: headingFont,
              textShadow: heroImageUrl
                ? '2px 2px 4px rgba(0,0,0,0.5)'
                : 'none',
              color: heroImageUrl ? '#ffffff' : '#333',
            }}
          >
            {brideName} & {groomName}
          </h1>

          {/* Date */}
          {weddingDate && (
            <p
              className="text-xl sm:text-2xl md:text-3xl font-light tracking-wide"
              style={{
                textShadow: heroImageUrl
                  ? '1px 1px 2px rgba(0,0,0,0.5)'
                  : 'none',
                color: heroImageUrl ? '#ffffff' : '#666',
              }}
            >
              {formatDate(weddingDate)}
            </p>
          )}

          {countdown && (
            <div
              className="mx-auto mt-6 grid max-w-md grid-cols-4 gap-2"
              role="timer"
              aria-label={copy.countdownLabel}
            >
              {[
                { value: countdown.days, label: copy.countdownDays },
                { value: countdown.hours, label: copy.countdownHours },
                { value: countdown.minutes, label: copy.countdownMinutes },
                { value: countdown.seconds, label: copy.countdownSeconds },
              ].map(({ value, label }) => (
                <div key={label} className="min-w-0">
                  <span
                    className="block text-2xl font-light leading-none tabular-nums sm:text-4xl"
                    style={{
                      fontFamily: headingFont,
                      textShadow: heroImageUrl
                        ? '1px 1px 2px rgba(0,0,0,0.5)'
                        : 'none',
                      color: heroImageUrl ? '#ffffff' : '#333',
                    }}
                  >
                    {value}
                  </span>
                  <span
                    className="mt-2 block text-[9px] uppercase tracking-[0.12em] sm:text-xs"
                    style={{
                      textShadow: heroImageUrl
                        ? '1px 1px 2px rgba(0,0,0,0.5)'
                        : 'none',
                      color: heroImageUrl ? '#ffffff' : '#666',
                    }}
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Scroll indicator */}
          <div className="mt-12 animate-bounce">
            <svg
              className="w-6 h-6 mx-auto"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
              style={{
                color: heroImageUrl ? '#ffffff' : primaryColor,
              }}
            >
              <path d="M19 14l-7 7m0 0l-7-7m7 7V3"></path>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
