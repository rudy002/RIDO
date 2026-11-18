import type { TFunction } from 'i18next';

import { elisionContext } from '@/lib/i18n/elision';
import type { TripDirection } from '@/lib/rides/types';

/*
 * Premiers messages WhatsApp, écrits dans la langue de l'appli : l'événement, le sens du trajet et
 * la ville suffisent à l'autre pour comprendre sans contexte. Jamais d'adresse exacte.
 */

type ContactContext = {
  /** Prénom de la personne à qui l'on écrit. */
  name: string;
  /** Titre de l'événement. */
  event: string;
  direction: TripDirection;
  /** Ville de celui qui écrit (départ à l'aller, arrivée au retour). */
  city: string;
};

/** Un passager écrit à un conducteur. `partySize` : personnes à emmener, lui compris. */
export function messageToDriver(
  t: TFunction,
  context: ContactContext & { partySize: number }
): string {
  return [
    t(`contactMessage.toDriver.${context.direction}`, {
      ...context,
      context: elisionContext(context.city),
    }),
    context.partySize > 1 ? t('contactMessage.toDriver.group', { size: context.partySize }) : '',
    t('contactMessage.toDriver.ask'),
  ]
    .filter(Boolean)
    .join(' ');
}

/** Un conducteur écrit à un passager qui cherche une place près de chez lui. */
export function messageToPassenger(t: TFunction, context: ContactContext): string {
  return [
    t(`contactMessage.toPassenger.${context.direction}`, {
      ...context,
      context: elisionContext(context.city),
    }),
    t('contactMessage.toPassenger.ask'),
  ].join(' ');
}
