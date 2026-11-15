import { useRouter, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { useAppData } from '@/lib/data/store';
import { useTheme } from '@/lib/design/use-theme';
import i18n, { currentLanguage } from '@/lib/i18n';
import { formatTime } from '@/lib/i18n/format';

import {
  enableNotifications,
  onNotificationsGranted,
  scheduleReminders,
  urlOf,
  useLastNotificationResponse,
  type ReminderText,
} from './device';
import { remindersFor } from './reminders';

/** Les rappels attendent que les changements rapprochés (relectures) soient passés. */
const REMINDER_DELAY_MS = 1500;
/** Navigation pas encore prête (démarrage) : on réessaie un peu plus tard. */
const OPEN_RETRY_MS = 500;

/**
 * Demande l'autorisation d'envoyer des notifications, au moment où elles deviennent utiles
 * (après une inscription, une voiture publiée, un événement créé). Une seule fois : Android ne
 * redemande pas après un refus.
 */
export function askForNotifications(): void {
  void enableNotifications({
    ask: true,
    language: currentLanguage(),
    channelName: i18n.t('notifications.channel'),
  });
}

/**
 * Notifications de l'appli, à monter une fois à la racine : enregistre ce téléphone (s'il les
 * accepte déjà), tient les rappels à jour, et ouvre l'écran d'une notification touchée.
 * `navigationReady` : la navigation est affichée (on ne peut pas ouvrir d'écran avant).
 */
export function useNotifications(navigationReady: boolean): void {
  const router = useRouter();
  const data = useAppData();
  const { language } = useTheme();

  // Compte ou langue qui change : le serveur doit savoir où et comment écrire.
  useEffect(() => {
    if (!data.userId) return;
    void enableNotifications({
      ask: false,
      language,
      channelName: i18n.t('notifications.channel'),
    });
  }, [data.userId, language]);

  // Rappels : reprogrammés seulement s'ils ont changé (heures, trajets, langue), et jamais avant
  // que les données du compte soient connues (sinon on effacerait ceux déjà programmés). Une
  // autorisation qui vient d'être accordée les fait programmer aussitôt.
  const scheduled = useRef<string | null>(null);
  const [granted, setGranted] = useState(0);
  useEffect(
    () =>
      onNotificationsGranted(() => {
        scheduled.current = null;
        setGranted((n) => n + 1);
      }),
    []
  );
  useEffect(() => {
    if (!data.userId) return;
    const reminders = remindersFor(data, new Date());
    const signature = JSON.stringify([
      language,
      reminders.map((r) => [r.id, r.at.getTime(), r.eventTitle, r.driverFirstName ?? '']),
    ]);
    if (signature === scheduled.current) return;
    const text: ReminderText = (reminder) => {
      const time = formatTime(reminder.departure, language);
      return {
        title: i18n.t('notifications.reminder.title'),
        body: reminder.driverFirstName
          ? i18n.t('notifications.reminder.passenger', {
              driver: reminder.driverFirstName,
              event: reminder.eventTitle,
              time,
            })
          : i18n.t('notifications.reminder.driver', { event: reminder.eventTitle, time }),
      };
    };
    const timer = setTimeout(() => {
      void scheduleReminders(reminders, text).then((done) => {
        if (done) scheduled.current = signature;
      });
    }, REMINDER_DELAY_MS);
    return () => clearTimeout(timer);
  }, [data, language, granted]);

  // Notification touchée (appli ouverte, en arrière-plan ou fermée) : son écran s'ouvre, une fois,
  // dès que la navigation est prête.
  const response = useLastNotificationResponse();
  const opened = useRef<string | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const url = urlOf(response);
    const id = response?.notification.request.identifier ?? null;
    if (!url || !navigationReady || id === opened.current) return;
    try {
      router.push(url as Href);
      opened.current = id;
    } catch {
      const timer = setTimeout(() => setRetry((n) => n + 1), OPEN_RETRY_MS);
      return () => clearTimeout(timer);
    }
  }, [response, navigationReady, router, retry]);
}
