import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { LegalPage } from '@/components/legal/LegalPage';
import { Button } from '@/components/ui/Button';
import { ConfirmSheet } from '@/components/ui/ConfirmSheet';
import { signOut } from '@/lib/data/commands';
import { useSingleFlight } from '@/lib/data/hooks';

/**
 * Suppression du compte : comment faire, et le bouton pour le faire sur cet appareil. Le Play Store
 * exige une adresse web pour cette page.
 */
export default function DeleteAccountRoute() {
  const router = useRouter();
  const { t } = useTranslation();
  const once = useSingleFlight();
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <LegalPage
        page="deleteAccount"
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        footer={
          <Button
            variant="danger"
            label={t('legal.deleteAccount.action')}
            onPress={() => setConfirming(true)}
          />
        }
      />
      <ConfirmSheet
        visible={confirming}
        title={t('profile.signOutConfirm.title')}
        message={t('profile.signOutConfirm.message')}
        confirmLabel={t('profile.signOut')}
        cancelLabel={t('profile.signOutConfirm.keep')}
        onConfirm={() =>
          void once(async () => {
            setConfirming(false);
            if (await signOut()) router.replace('/');
          })
        }
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}
