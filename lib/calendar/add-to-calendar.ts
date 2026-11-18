import { createEventInCalendarAsync } from 'expo-calendar/legacy';
import { Linking } from 'react-native';

import { googleCalendarUrl, type CalendarEntry } from './calendar-event';

/**
 * Ouvre le formulaire de l'agenda du téléphone, déjà rempli : la personne n'a qu'à enregistrer.
 * Aucune autorisation demandée (Android ; iOS 17 et plus). En cas d'échec, Google Agenda.
 */
export async function addToCalendar(entry: CalendarEntry): Promise<void> {
  try {
    await createEventInCalendarAsync({
      title: entry.title,
      startDate: entry.startsAt,
      endDate: entry.endsAt,
      location: entry.location,
      notes: entry.notes,
    });
  } catch {
    await Linking.openURL(googleCalendarUrl(entry)).catch(() => undefined);
  }
}
