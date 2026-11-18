import { eventShareUrl } from '@/lib/events/share';
import type { EventSummary } from '@/lib/events/types';

/** Ce qu'on met dans l'agenda : titre, horaires, lieu, et une note avec le lien de l'événement. */
export type CalendarEntry = {
  title: string;
  startsAt: Date;
  endsAt: Date;
  location: string;
  notes: string;
};

export function calendarEntryOf(
  event: Pick<EventSummary, 'id' | 'title' | 'startsAt' | 'endsAt' | 'venue' | 'description'>
): CalendarEntry {
  const link = eventShareUrl(event.id);
  return {
    title: event.title,
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    location: event.venue,
    notes: event.description ? `${event.description}\n\n${link}` : link,
  };
}

/** « 20270614T163000Z » : format des dates de Google Agenda (UTC). */
function googleDate(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
}

/** Google Agenda, pré-rempli : marche dans n'importe quel navigateur, sans compte Rido. */
export function googleCalendarUrl(entry: CalendarEntry): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: entry.title,
    dates: `${googleDate(entry.startsAt)}/${googleDate(entry.endsAt)}`,
    location: entry.location,
    details: entry.notes,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
