import { Stack, useLocalSearchParams, useRouter } from 'expo-router';

import { EventInvitation } from '@/components/event/EventInvitation';
import { EventNotFound } from '@/components/event/EventNotFound';
import { addToCalendar } from '@/lib/calendar/add-to-calendar';
import { calendarEntryOf } from '@/lib/calendar/calendar-event';
import { useEventContext } from '@/lib/data/hooks';
import { myRidePath } from '@/lib/data/navigation';
import { isOrganizer } from '@/lib/data/selectors';

/** I1 — lien d'invitation : rido://e/<id> et /e/<id> sur le web. */
export default function EventInvitationRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data, event, summary, me, loading } = useEventContext(id);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      {event && summary ? (
        <EventInvitation
          event={summary}
          registeredAs={me?.role}
          // Ouverte depuis un lien, l'invitation est le premier écran : pas de flèche retour.
          onBack={router.canGoBack() ? () => router.back() : undefined}
          isOrganizer={isOrganizer(data, event)}
          onJoin={() => router.push({ pathname: '/e/[id]/join', params: { id: event.id } })}
          onOpenMyRide={() => router.push(myRidePath(data, event.id))}
          onOpenDashboard={() =>
            router.push({ pathname: '/events/[id]', params: { id: event.id } })
          }
          onAddToCalendar={() => void addToCalendar(calendarEntryOf(summary))}
        />
      ) : (
        <EventNotFound loading={loading} />
      )}
    </>
  );
}
