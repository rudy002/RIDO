import { Linking } from 'react-native';

import { addToCalendar } from '../add-to-calendar';

const entry = {
  title: 'Mariage',
  startsAt: new Date('2027-06-14T16:30:00Z'),
  endsAt: new Date('2027-06-14T22:00:00Z'),
  location: 'Domaine',
  notes: 'https://rido.expo.app/e/mariage',
};

jest.mock('expo-calendar/legacy', () => ({ createEventInCalendarAsync: jest.fn() }));

describe('addToCalendar', () => {
  const calendar = jest.requireMock<{ createEventInCalendarAsync: jest.Mock }>(
    'expo-calendar/legacy'
  );
  const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);

  beforeEach(() => jest.clearAllMocks());

  it('ouvre le formulaire de l’agenda du téléphone, déjà rempli', async () => {
    calendar.createEventInCalendarAsync.mockResolvedValue({ action: 'done', id: null });
    await addToCalendar(entry);
    expect(calendar.createEventInCalendarAsync).toHaveBeenCalledWith({
      title: 'Mariage',
      startDate: entry.startsAt,
      endDate: entry.endsAt,
      location: 'Domaine',
      notes: entry.notes,
    });
    expect(openURL).not.toHaveBeenCalled();
  });

  it('ouvre Google Agenda si l’agenda du téléphone n’est pas disponible', async () => {
    calendar.createEventInCalendarAsync.mockRejectedValue(new Error('unavailable'));
    await addToCalendar(entry);
    expect(openURL).toHaveBeenCalledWith(
      expect.stringMatching(/^https:\/\/calendar\.google\.com\/calendar\/render\?/)
    );
  });
});
