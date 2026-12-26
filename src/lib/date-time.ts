export const WEDDING_TIME_ZONE = 'America/Mexico_City';

export function getDatePartsInTimeZone(
  date: Date | string | null | undefined,
  timeZone = WEDDING_TIME_ZONE,
) {
  if (!date) return null;
  const parsedDate = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return null;

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(parsedDate);
  const getPart = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);
  const year = getPart('year');
  const month = getPart('month');
  const day = getPart('day');
  if (!year || !month || !day) return null;
  return { year, month, day };
}

export function getTimeInTimeZone(
  date: Date | string | null | undefined,
  time: string,
  timeZone = WEDDING_TIME_ZONE,
) {
  const dateParts = getDatePartsInTimeZone(date, timeZone);
  const timeMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!dateParts || !timeMatch) return null;

  const targetAsUtc = Date.UTC(
    dateParts.year,
    dateParts.month - 1,
    dateParts.day,
    Number(timeMatch[1]),
    Number(timeMatch[2]),
  );
  const targetParts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(targetAsUtc));
  const getPart = (type: string) =>
    Number(targetParts.find((part) => part.type === type)?.value);
  const zonedAsUtc = Date.UTC(
    getPart('year'),
    getPart('month') - 1,
    getPart('day'),
    getPart('hour'),
    getPart('minute'),
    getPart('second'),
  );

  return new Date(targetAsUtc - (zonedAsUtc - targetAsUtc));
}
