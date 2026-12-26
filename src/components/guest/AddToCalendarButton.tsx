import { CalendarPlus } from 'lucide-react';
import { toast } from 'sonner';
import { getDatePartsInTimeZone, getTimeInTimeZone } from '../../lib/date-time';
import { useGuestLanguage } from './GuestLanguageContext';
import { BEIGE } from './theme';

interface AddToCalendarButtonProps {
  date?: Date | string | null;
  time?: string;
  title: string;
  location?: string;
  description: string;
  uid: string;
  textColor: string;
  borderColor: string;
  backgroundColor?: string;
}

function escapeCalendarText(value: string) {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function foldCalendarLine(line: string) {
  const encoder = new TextEncoder();
  let folded = '';
  let current = '';
  let currentBytes = 0;

  for (const character of line) {
    const characterBytes = encoder.encode(character).length;
    if (currentBytes + characterBytes > 75) {
      folded += `${current}\r\n `;
      current = '';
      currentBytes = 1;
    }
    current += character;
    currentBytes += characterBytes;
  }

  return folded + current;
}

function formatUtcDate(date: Date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function formatDateValue(year: number, month: number, day: number) {
  return `${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;
}

function nextDateValue(year: number, month: number, day: number) {
  const nextDate = new Date(Date.UTC(year, month - 1, day + 1));
  return formatDateValue(
    nextDate.getUTCFullYear(),
    nextDate.getUTCMonth() + 1,
    nextDate.getUTCDate(),
  );
}

export function AddToCalendarButton({
  date,
  time,
  title,
  location,
  description,
  uid,
  textColor,
  borderColor,
  backgroundColor = BEIGE,
}: AddToCalendarButtonProps) {
  const { copy } = useGuestLanguage();

  const downloadCalendarFile = () => {
    if (!date) {
      throw new Error('A wedding date is required to create the calendar event.');
    }

    const start = time ? getTimeInTimeZone(date, time) : null;
    if (time && !start) {
      throw new Error('The wedding date or time is invalid.');
    }

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Weddingly Builder//Wedding Invitation//ES',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${escapeCalendarText(`${uid}@weddingly-builder`)}`,
      `DTSTAMP:${formatUtcDate(new Date())}`,
    ];

    if (start) {
      const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
      lines.push(
        `DTSTART:${formatUtcDate(start)}`,
        `DTEND:${formatUtcDate(end)}`,
      );
    } else {
      const dateParts = getDatePartsInTimeZone(date);
      if (!dateParts) {
        throw new Error('The wedding date is invalid.');
      }
      lines.push(
        `DTSTART;VALUE=DATE:${formatDateValue(dateParts.year, dateParts.month, dateParts.day)}`,
        `DTEND;VALUE=DATE:${nextDateValue(dateParts.year, dateParts.month, dateParts.day)}`,
      );
    }

    lines.push(
      `SUMMARY:${escapeCalendarText(title)}`,
      `DESCRIPTION:${escapeCalendarText(description)}`,
    );
    if (location?.trim()) {
      lines.push(`LOCATION:${escapeCalendarText(location.trim())}`);
    }
    lines.push('END:VEVENT', 'END:VCALENDAR');

    const content = `${lines.map(foldCalendarLine).join('\r\n')}\r\n`;
    const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${uid.replace(/[^a-zA-Z0-9-]/g, '-')}-boda.ics`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
  };

  return (
    <button
      type="button"
      onClick={() => {
        try {
          downloadCalendarFile();
        } catch (error) {
          console.error('Failed to create calendar event:', error);
          toast.error(copy.calendarDownloadError);
        }
      }}
      className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-opacity hover:opacity-95"
      style={{
        color: textColor,
        borderColor,
        backgroundColor: `${backgroundColor}e6`,
      }}
    >
      <CalendarPlus aria-hidden="true" className="h-4 w-4" />
      {copy.addToCalendar}
    </button>
  );
}
