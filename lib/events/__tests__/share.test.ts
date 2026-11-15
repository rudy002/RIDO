import { displayUrl, eventShareUrl } from '@/lib/events/share';

describe('lien d’invitation', () => {
  const previous = process.env.EXPO_PUBLIC_SHARE_BASE_URL;
  afterEach(() => {
    process.env.EXPO_PUBLIC_SHARE_BASE_URL = previous;
  });

  it('mène au site, pour s’ouvrir chez tout le monde (navigateur ou appli)', () => {
    process.env.EXPO_PUBLIC_SHARE_BASE_URL = 'https://rido.expo.app/';
    expect(eventShareUrl('mariage-0123abcd')).toBe('https://rido.expo.app/e/mariage-0123abcd');
  });

  it('garde un lien en hébreu lisible une fois affiché', () => {
    process.env.EXPO_PUBLIC_SHARE_BASE_URL = 'https://rido.expo.app';
    const url = eventShareUrl('חתונה-0123abcd');
    expect(url).toBe('https://rido.expo.app/e/%D7%97%D7%AA%D7%95%D7%A0%D7%94-0123abcd');
    expect(displayUrl(url)).toBe('rido.expo.app/e/חתונה-0123abcd');
  });
});
