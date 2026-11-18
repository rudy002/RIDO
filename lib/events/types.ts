import type { CountryCode } from '@/lib/phone/phone';
import type { TimeWindow, TripDirection, ZoneActivity } from '@/lib/rides/types';

export const EVENT_TYPES = ['wedding', 'barMitzvah', 'birthday', 'festival', 'other'] as const;
export type EventType = (typeof EVENT_TYPES)[number];

/** Ce qu'un invité voit d'un événement avant de rejoindre le covoiturage. */
export type EventSummary = {
  id: string;
  type: EventType;
  title: string;
  startsAt: Date;
  endsAt: Date;
  venue: string;
  /** Pays de l'événement : indicatif téléphonique proposé par défaut. */
  country: CountryCode;
  /** Absent tant que l'organisateur n'a pas donné son nom. */
  organizerName?: string;
  /** Petit texte de l'organisateur ; absent s'il n'en a pas écrit. */
  description?: string;
  /** Ville ou quartier du lieu (liste de l'appli) ; absent pour un ancien événement. */
  venuePlaceId?: string;
  seatsOffered: number;
  guestsCount: number;
  /** Créneau conseillé pour le trajet aller. */
  outboundWindow: TimeWindow;
  /** Heure approximative du retour. */
  returnAround: Date;
  activeZones: ZoneActivity[];
  /** Trajets organisés : l'aller, le retour ou les deux. */
  directions: TripDirection[];
};

/** Ce que l'organisateur saisit pour créer un événement (O1). */
export type EventDraft = {
  type: EventType;
  name: string;
  venue: string;
  startsAt: Date;
  /** Après `startsAt` ; le lendemain si l'événement finit après minuit. */
  endsAt: Date;
  /** Trajets à organiser : l'aller, le retour ou les deux. */
  directions: TripDirection[];
  /** Facultative : vide = pas de description. */
  description: string;
  /** Ville ou quartier du lieu choisi dans la liste ; null : saisie libre ou pays sans liste. */
  venuePlaceId: string | null;
};

/** Longueur maximale de la description (vérifiée aussi par le serveur). */
export const EVENT_DESCRIPTION_MAX = 500;

/** Invité qui n'a encore trouvé aucun trajet. */
export type UnmatchedGuest = {
  /** La recherche concernée (un sens). */
  id: string;
  /** La personne : la même peut être sans solution à l'aller et au retour. */
  participantId: string;
  name: string;
  city: string;
  partySize: number;
  /** E.164, pour le relancer directement. */
  phone: string;
};

/** Places proposées et demandes, pour une zone de départ. */
export type ZoneDemand = { zone: string; seats: number; requests: number };

/** Vue de l'organisateur sur un sens de trajet (O3). */
export type DirectionOverview = {
  drivers: number;
  freeSeats: number;
  unmatched: UnmatchedGuest[];
  zones: ZoneDemand[];
};
