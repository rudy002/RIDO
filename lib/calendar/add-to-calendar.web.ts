import { Linking } from 'react-native';

import { googleCalendarUrl, type CalendarEntry } from './calendar-event';

/** Sur le site : Google Agenda, pré-rempli, dans un nouvel onglet. */
export async function addToCalendar(entry: CalendarEntry): Promise<void> {
  await Linking.openURL(googleCalendarUrl(entry)).catch(() => undefined);
}
