import i18n from '@/lib/i18n';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { CONTACT_EMAIL, LEGAL_OWNER } from '@/lib/legal/config';

import { LegalPage } from '../LegalPage';

describe('pages légales', () => {
  beforeAll(async () => {
    await i18n.changeLanguage('fr');
  });

  it('affiche la politique de confidentialité complète, avec le responsable et le contact', async () => {
    await render(<LegalPage page="privacy" onBack={jest.fn()} />);
    expect(screen.getByRole('header', { name: 'Politique de confidentialité' })).toBeOnTheScreen();
    expect(screen.getByText('Qui est responsable')).toBeOnTheScreen();
    expect(screen.getByText('Changements')).toBeOnTheScreen();
    expect(screen.getByText(new RegExp(`édité par ${LEGAL_OWNER}`))).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: `Une question ? Écris-nous : ${CONTACT_EMAIL}` })
    ).toBeOnTheScreen();
  });

  it('affiche les conditions d’utilisation et revient en arrière', async () => {
    const onBack = jest.fn();
    await render(<LegalPage page="terms" onBack={onBack} />);
    expect(screen.getByText('Rido n’est pas un transporteur'.replace('’', "'"))).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Retour' }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('existe en hébreu et en anglais', async () => {
    await i18n.changeLanguage('he');
    await render(<LegalPage page="deleteAccount" onBack={jest.fn()} />);
    expect(screen.getByRole('header', { name: 'מחיקת החשבון שלי' })).toBeOnTheScreen();
    await i18n.changeLanguage('en');
    await render(<LegalPage page="privacy" onBack={jest.fn()} />);
    expect(screen.getByRole('header', { name: 'Privacy policy' })).toBeOnTheScreen();
    await i18n.changeLanguage('fr');
  });
});
