import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { LinkButton } from '@/components/ui/LinkButton';
import { useTheme } from '@/lib/design/use-theme';

/**
 * Rappel des conditions là où l'on saisit ses informations (inscription, création d'événement),
 * avec les deux pages à portée de main.
 */
type LegalLinksProps = {
  onOpen: (page: 'terms' | 'privacy') => void;
};

export function LegalLinks({ onOpen }: LegalLinksProps) {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xs }}>
      <AppText variant="caption" color="textMuted" style={{ textAlign: 'center' }}>
        {t('legal.links.note')}
      </AppText>
      <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' }}>
        <LinkButton label={t('legal.links.terms')} onPress={() => onOpen('terms')} />
        <LinkButton label={t('legal.links.privacy')} onPress={() => onOpen('privacy')} />
      </View>
    </View>
  );
}
