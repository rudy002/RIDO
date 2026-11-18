import { Linking } from 'react-native';

import { googleCalendarUrl, type CalendarEntry } from './calendar-event';

type CalendarModule = typeof import('expo-calendar/legacy');

/**
 * Ouvre le formulaire de l'agenda du téléphone, déjà rempli : la personne n'a qu'à enregistrer.
 * Aucune autorisation demandée (Android ; iOS 17 et plus). Le module est chargé au moment du
 * toucher : une version de l'appli construite sans lui ne plante pas, elle ouvre Google Agenda.
 */
export async function addToCalendar(entry: CalendarEntry): Promise<void> {
  try {
    // Chargé ici et non en tête de fichier : absent de la version installée, il lève une erreur.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createEventInCalendarAsync } = require('expo-calendar/legacy') as CalendarModule;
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
