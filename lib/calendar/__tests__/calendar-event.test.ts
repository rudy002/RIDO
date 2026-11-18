import { calendarEntryOf, googleCalendarUrl } from '../calendar-event';

const event = {
  id: 'lea-samuel-0123',
  title: 'Mariage de Léa et Samuel',
  startsAt: new Date('2027-06-14T16:30:00Z'),
  endsAt: new Date('2027-06-14T22:00:00Z'),
  venue: 'Domaine des Oliviers',
};

describe('ajout à l’agenda', () => {
  const previous = process.env.EXPO_PUBLIC_SHARE_BASE_URL;
  beforeAll(() => {
    process.env.EXPO_PUBLIC_SHARE_BASE_URL = 'https://rido.expo.app';
  });
  afterAll(() => {
    process.env.EXPO_PUBLIC_SHARE_BASE_URL = previous;
  });

  it('reprend le titre, les horaires, le lieu, la description et le lien', () => {
    const entry = calendarEntryOf({ ...event, description: 'Tenue blanche' });
    expect(entry).toMatchObject({
      title: 'Mariage de Léa et Samuel',
      startsAt: event.startsAt,
      endsAt: event.endsAt,
      location: 'Domaine des Oliviers',
    });
    expect(entry.notes).toBe('Tenue blanche\n\nhttps://rido.expo.app/e/lea-samuel-0123');
    expect(calendarEntryOf(event).notes).toBe('https://rido.expo.app/e/lea-samuel-0123');
  });

  it('pré-remplit Google Agenda (dates en UTC)', () => {
    const url = new URL(googleCalendarUrl(calendarEntryOf(event)));
    expect(url.origin + url.pathname).toBe('https://calendar.google.com/calendar/render');
    expect(url.searchParams.get('action')).toBe('TEMPLATE');
    expect(url.searchParams.get('text')).toBe('Mariage de Léa et Samuel');
    expect(url.searchParams.get('dates')).toBe('20270614T163000Z/20270614T220000Z');
    expect(url.searchParams.get('location')).toBe('Domaine des Oliviers');
  });
});
