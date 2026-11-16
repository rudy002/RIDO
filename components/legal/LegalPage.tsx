import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { BackButton } from '@/components/ui/BackButton';
import { LinkButton } from '@/components/ui/LinkButton';
import { Screen } from '@/components/ui/Screen';
import { useTheme } from '@/lib/design/use-theme';
import { formatFullDate } from '@/lib/i18n/format';
import { CONTACT_EMAIL, contactUrl, LEGAL_OWNER, LEGAL_UPDATED } from '@/lib/legal/config';

type LegalSection = { title: string; body: string };

type LegalPageProps = {
  /** Clé des textes : `legal.privacy`, `legal.terms`, `legal.deleteAccount`. */
  page: 'privacy' | 'terms' | 'deleteAccount';
  onBack: () => void;
  /** Action en bas de page (« Effacer mon compte »). */
  footer?: ReactNode;
};

/** Une page légale : titre, date de mise à jour, sections, contact. */
export function LegalPage({ page, onBack, footer }: LegalPageProps) {
  const { t } = useTranslation();
  const { spacing, language } = useTheme();
  const values = { owner: LEGAL_OWNER, email: CONTACT_EMAIL };
  // Sections numérotées (« 1 », « 2 »…) dans les fichiers de traduction, dans l'ordre.
  const raw = t(`legal.${page}.sections`, { returnObjects: true, ...values }) as
    Record<string, LegalSection> | string;
  const sections = typeof raw === 'string' ? [] : Object.values(raw);

  return (
    <Screen footer={footer}>
      <View style={{ alignItems: 'flex-start' }}>
        <BackButton onPress={onBack} />
      </View>

      <View style={{ gap: spacing.xs }}>
        <AppText variant="title" accessibilityRole="header">
          {t(`legal.${page}.title`)}
        </AppText>
        <AppText color="textMuted">
          {t('legal.updated', { date: formatFullDate(LEGAL_UPDATED, language) })}
        </AppText>
      </View>

      <AppText>{t(`legal.${page}.intro`, values)}</AppText>

      {sections.map((section) => (
        <View key={section.title} style={{ gap: spacing.xs }}>
          <AppText variant="heading" accessibilityRole="header">
            {section.title}
          </AppText>
          <AppText>{section.body}</AppText>
        </View>
      ))}

      <LinkButton
        label={t('legal.contact', values)}
        onPress={() => void Linking.openURL(contactUrl('Rido')).catch(() => undefined)}
      />
    </Screen>
  );
}
