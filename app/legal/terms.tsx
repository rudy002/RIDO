import { Stack, useRouter } from 'expo-router';

import { LegalPage } from '@/components/legal/LegalPage';

/** Conditions d'utilisation. */
export default function TermsRoute() {
  const router = useRouter();
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <LegalPage
        page="terms"
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      />
    </>
  );
}
