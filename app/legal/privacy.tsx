import { Stack, useRouter } from 'expo-router';

import { LegalPage } from '@/components/legal/LegalPage';

/** Politique de confidentialité (exigée par les magasins d'applis). */
export default function PrivacyRoute() {
  const router = useRouter();
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <LegalPage
        page="privacy"
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      />
    </>
  );
}
