import i18n from '@/lib/i18n';

import { messageToDriver, messageToPassenger } from '../messages';

const base = { name: 'David', event: 'Mariage de Léa et Samuel', city: 'Ashdod' };

describe('premiers messages WhatsApp', () => {
  afterAll(async () => {
    await i18n.changeLanguage('fr');
  });

  it('le passager dit l’événement, le sens du trajet et sa ville', async () => {
    await i18n.changeLanguage('fr');
    expect(messageToDriver(i18n.t, { ...base, direction: 'outbound', partySize: 1 })).toBe(
      'Salut David ! Je viens à « Mariage de Léa et Samuel » et je cherche une place pour l’aller, au départ d’Ashdod. Je t’ai trouvé sur Rido : il te reste de la place ?'
    );
    expect(messageToDriver(i18n.t, { ...base, direction: 'return', partySize: 3 })).toContain(
      'pour le retour, vers Ashdod. Nous sommes 3. Je t’ai trouvé'
    );
    expect(
      messageToDriver(i18n.t, { ...base, city: 'Tel-Aviv', direction: 'outbound', partySize: 1 })
    ).toContain('au départ de Tel-Aviv.');
  });

  it('le conducteur propose sa place, dans le bon sens', async () => {
    await i18n.changeLanguage('fr');
    expect(messageToPassenger(i18n.t, { ...base, name: 'Sarah', direction: 'outbound' })).toBe(
      'Salut Sarah ! Je vais à « Mariage de Léa et Samuel » en voiture au départ d’Ashdod, et j’ai de la place pour l’aller. Je t’ai vu sur Rido : ça t’intéresse ?'
    );
  });

  it('écrit dans la langue de l’appli', async () => {
    await i18n.changeLanguage('en');
    expect(messageToDriver(i18n.t, { ...base, direction: 'outbound', partySize: 2 })).toBe(
      'Hi David! I’m going to “Mariage de Léa et Samuel” and I’m looking for a seat on the way there, from Ashdod. There are 2 of us. I found you on Rido: do you still have room?'
    );
    await i18n.changeLanguage('he');
    expect(messageToPassenger(i18n.t, { ...base, city: 'אשדוד', direction: 'return' })).toBe(
      'היי David! אני חוזר/ת מ"Mariage de Léa et Samuel" לאשדוד, ויש לי מקום בחזור. ראיתי אותך ב-Rido: מתאים לך?'
    );
  });
});
