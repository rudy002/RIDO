import { Stack, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';

/** Adresse qui ne mène à aucun écran (lien mal copié, ancienne adresse) : retour à l'accueil. */
export default function NotFoundScreen() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <>
      <Stack.Screen options={{ headerShown: false, title: t('notFound.title') }} />
      <Screen footer={<Button label={t('notFound.back')} onPress={() => router.replace('/')} />}>
        <AppText variant="title" accessibilityRole="header">
          {t('notFound.title')}
        </AppText>
        <AppText color="textMuted">{t('notFound.message')}</AppText>
      </Screen>
    </>
  );
}
