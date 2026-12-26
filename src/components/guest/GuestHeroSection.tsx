import { useEffect, useState } from 'react';
import { useGuestLanguage } from './GuestLanguageContext';
import { AddToCalendarButton } from './AddToCalendarButton';
import { getTimeInTimeZone } from '../../lib/date-time';
import { BEIGE, PLUM } from './theme';

interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface HeroSectionProps {
  weddingDate?: Date | string | null;
  countdownDate?: Date | string | null;
  countdownTime?: string;
  calendarTitle: string;
  calendarLocation?: string;
  calendarDescription: string;
  calendarUid: string;
  heroImageUrl?: string;
  primaryColor?: string;
  backgroundColor?: string;
  gradientColor?: string;
  headingFont?: string;
  guestName?: string;
}

export function GuestHeroSection({
  weddingDate,
  countdownDate = weddingDate,
  countdownTime,
  calendarTitle,
  calendarLocation,
  calendarDescription,
  calendarUid,
  heroImageUrl,
  primaryColor = PLUM,
  backgroundColor = BEIGE,
  gradientColor = primaryColor,
  headingFont = 'Playfair Display',
  guestName,
}: HeroSectionProps) {
  const { language, copy } = useGuestLanguage();
  const [countdown, setCountdown] = useState<Countdown | null>(null);

  useEffect(() => {
    const targetDate = getTimeInTimeZone(
      countdownDate,
      countdownTime || '00:00',
    );
    if (targetDate === null) {
      setCountdown(null);
      return;
    }
    const target = targetDate.getTime();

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
          : `linear-gradient(135deg, ${backgroundColor} 0%, ${gradientColor}25 100%)`,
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
                color: heroImageUrl ? '#ffffff' : primaryColor,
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
              color: heroImageUrl ? '#ffffff' : primaryColor,
            }}
          >
            {copy.invitedToWedding}
          </p>

          <img
            src="/images/cris-roberto-rings.png"
            alt={copy.coupleLogoAlt}
            className="mx-auto mb-6 block w-full max-w-3xl object-contain"
            style={{
              filter: heroImageUrl ? 'brightness(0) invert(1)' : undefined,
            }}
          />

          {/* Date */}
          {weddingDate && (
            <p
              className="text-xl sm:text-2xl md:text-3xl font-light tracking-wide"
              style={{
                textShadow: heroImageUrl
                  ? '1px 1px 2px rgba(0,0,0,0.5)'
                  : 'none',
                color: heroImageUrl ? '#ffffff' : primaryColor,
              }}
            >
              {formatDate(weddingDate)}
            </p>
          )}

          {countdown && (
            <>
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
                        color: heroImageUrl ? '#ffffff' : primaryColor,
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
                        color: heroImageUrl ? '#ffffff' : primaryColor,
                      }}
                    >
                      {label}
                    </span>
                  </div>
                ))}
              </div>
              <AddToCalendarButton
                date={countdownDate ?? weddingDate}
                time={countdownTime}
                title={calendarTitle}
                location={calendarLocation}
                description={calendarDescription}
                uid={calendarUid}
                textColor={primaryColor}
                borderColor={primaryColor}
                backgroundColor={backgroundColor}
              />
            </>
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
