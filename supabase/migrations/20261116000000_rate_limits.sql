-- Rido — mise à jour n° 4 (à exécuter une fois, après 20261112000000_notifications.sql).
--
-- Anti-abus : limites par compte, larges pour un usage normal, bloquantes pour un robot.
--   - 20 événements créés par 24 h ;
--   - 50 inscriptions (nouvelles) par 24 h ;
--   - 10 téléphones enregistrés pour les notifications.
-- Au-delà, l'action est refusée avec le code 429 (« trop de demandes »).
-- Supabase limite déjà le nombre de comptes créés par heure et par adresse.
--
-- Les créations sont comptées dans un registre qui ne s'efface pas avec elles : créer puis
-- supprimer en boucle ne rend pas de quota. Les demandes d'un même compte sont traitées une à une
-- pendant le décompte : des demandes simultanées ne passent pas ensemble au-delà de la limite.
--
-- Tout ou rien : en cas d'erreur, rien n'est modifié.

begin;

-- Registre des créations (événements, inscriptions), gardé 2 jours.
create table public.rate_actions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  at timestamptz not null default now()
);
create index rate_actions_user_kind_at_idx on public.rate_actions (user_id, kind, at);
alter table public.rate_actions enable row level security;
revoke all on public.rate_actions from anon, authenticated;

-- Prend une unité du quota `p_kind` de l'utilisateur, ou refuse si la limite est atteinte.
create function public.take_quota(p_user uuid, p_kind text, p_limit int, p_window interval)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Une demande à la fois par compte et par type, jusqu'à la fin de l'action.
  perform pg_advisory_xact_lock(hashtextextended('rido:' || p_kind || ':' || p_user::text, 0));
  if (select count(*) from public.rate_actions
       where user_id = p_user and kind = p_kind and at > now() - p_window) >= p_limit then
    raise exception 'too many % today', p_kind using errcode = 'PT429';
  end if;
  insert into public.rate_actions (user_id, kind) values (p_user, p_kind);
  delete from public.rate_actions where user_id = p_user and at < now() - interval '2 days';
end
$$;

-- Déclenchés seulement pour une vraie nouvelle ligne (pas pour la modification d'une inscription
-- existante, qui passe par « on conflict … do update »).
create function public.limit_events()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.take_quota(new.organizer_id, 'events', 20, interval '24 hours');
  return null;
end
$$;

create function public.limit_registrations()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.take_quota(new.user_id, 'registrations', 50, interval '24 hours');
  return null;
end
$$;

-- Téléphones : c'est le nombre actuel qui compte (un compte effacé libère les siens).
create function public.limit_devices()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('rido:devices:' || new.user_id::text, 0));
  if (select count(*) from public.push_tokens where user_id = new.user_id) > 10 then
    raise exception 'too many devices' using errcode = 'PT429';
  end if;
  return null;
end
$$;

create trigger events_limit after insert on public.events
  for each row execute function public.limit_events();
create trigger participants_limit after insert on public.participants
  for each row execute function public.limit_registrations();
create trigger push_tokens_limit after insert on public.push_tokens
  for each row execute function public.limit_devices();

revoke all on function public.take_quota(uuid, text, int, interval) from public, anon, authenticated;
revoke all on function public.limit_events() from public, anon, authenticated;
revoke all on function public.limit_registrations() from public, anon, authenticated;
revoke all on function public.limit_devices() from public, anon, authenticated;

commit;
