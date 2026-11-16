-- Rido — mise à jour n° 4 (à exécuter une fois, après 20261112000000_notifications.sql).
--
-- Anti-abus : limites par compte, larges pour un usage normal, bloquantes pour un robot.
--   - 20 événements créés par 24 h ;
--   - 50 inscriptions (nouvelles) par 24 h ;
--   - 10 téléphones enregistrés pour les notifications.
-- Au-delà, l'action est refusée avec le code 429 (« trop de demandes »).
-- Supabase limite déjà le nombre de comptes créés par heure et par adresse.
--
-- Tout ou rien : en cas d'erreur, rien n'est modifié.

begin;

create function public.limit_events_per_day()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.events
       where organizer_id = new.organizer_id and created_at > now() - interval '24 hours') >= 20 then
    raise exception 'too many events today' using errcode = 'PT429';
  end if;
  return new;
end
$$;

create function public.limit_registrations_per_day()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.participants
       where user_id = new.user_id and created_at > now() - interval '24 hours') >= 50 then
    raise exception 'too many registrations today' using errcode = 'PT429';
  end if;
  return new;
end
$$;

create function public.limit_push_tokens()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.push_tokens where user_id = new.user_id) >= 10 then
    raise exception 'too many devices' using errcode = 'PT429';
  end if;
  return new;
end
$$;

-- Seulement à la création : modifier son inscription ou son événement n'est pas limité.
create trigger events_limit before insert on public.events
  for each row execute function public.limit_events_per_day();
create trigger participants_limit before insert on public.participants
  for each row execute function public.limit_registrations_per_day();
create trigger push_tokens_limit before insert on public.push_tokens
  for each row execute function public.limit_push_tokens();

revoke all on function public.limit_events_per_day() from public, anon, authenticated;
revoke all on function public.limit_registrations_per_day() from public, anon, authenticated;
revoke all on function public.limit_push_tokens() from public, anon, authenticated;

commit;
