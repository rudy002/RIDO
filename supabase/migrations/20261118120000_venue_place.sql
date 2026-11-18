-- Rido — mise à jour n° 6 (à exécuter une fois, après 20261118000000_event_description.sql).
--
-- Ville du lieu de l'événement : l'organisateur la choisit dans la liste de l'appli (identifiant
-- GeoNames, chiffres uniquement, comme les zones de départ). Elle place l'événement sur la carte.
-- Comme le titre et le lieu, elle figure dans l'aperçu de l'invitation.
--
-- Les anciennes versions de l'appli continuent de marcher : sans ville envoyée, la création n'en
-- met pas, et la modification garde celle qui existe.
--
-- Tout ou rien : en cas d'erreur, rien n'est modifié.

begin;

alter table public.events
  add column venue_place_id text check (venue_place_id ~ '^[0-9]{1,12}$');

-- Les fonctions changent de paramètres : l'ancienne version est retirée (une seule version par nom).
drop function public.create_event(text, text, text, timestamptz, timestamptz, text, text, text[], text, text);
drop function public.update_event(text, text, text, timestamptz, timestamptz, text, text[], text);

create function public.create_event(
  p_slug_base text,
  p_type text,
  p_title text,
  p_starts_at timestamptz,
  p_ends_at timestamptz,
  p_venue text,
  p_country text,
  p_directions text[],
  p_organizer_name text default null,
  p_description text default null,
  p_venue_place_id text default null
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := public.require_user();
  v_base text;
  v_id text;
begin
  v_base := btrim(regexp_replace(lower(coalesce(nullif(btrim(p_slug_base), ''), p_title)), '[^a-z0-9א-ת]+', '-', 'g'), '-');
  v_base := btrim(left(v_base, 30), '-');
  if v_base = '' then
    v_base := 'evenement';
  end if;
  loop
    -- 32 caractères aléatoires (122 bits) : le lien est la seule clé d'accès, il doit être impossible à deviner.
    v_id := v_base || '-' || replace(gen_random_uuid()::text, '-', '');
    exit when not exists (select 1 from public.events where id = v_id);
  end loop;

  insert into public.events (id, type, title, starts_at, ends_at, venue, country, directions, organizer_id,
                             organizer_name, description, venue_place_id)
  values (v_id, p_type, btrim(p_title), p_starts_at, p_ends_at, btrim(p_venue), p_country, p_directions, v_uid,
          nullif(btrim(p_organizer_name), ''), public.clean_description(p_description),
          nullif(p_venue_place_id, ''));
  return v_id;
end
$$;

-- `p_description`, `p_venue_place_id` : absent (null) = inchangé ; texte vide = retiré.
create function public.update_event(
  p_id text,
  p_type text,
  p_title text,
  p_starts_at timestamptz,
  p_ends_at timestamptz,
  p_venue text,
  p_directions text[],
  p_description text default null,
  p_venue_place_id text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := public.require_user();
  e public.events%rowtype;
  v_start_shift interval;
  v_end_shift interval;
  v_removed text[];
begin
  select * into e from public.events where id = p_id and organizer_id = v_uid for update;
  if not found then
    raise exception 'event not found' using errcode = 'PT404';
  end if;
  v_start_shift := p_starts_at - e.starts_at;
  v_end_shift := p_ends_at - e.ends_at;
  v_removed := array(select dir from unnest(e.directions) as dir where not (dir = any (p_directions)));

  update public.events
     set type = p_type, title = btrim(p_title), starts_at = p_starts_at, ends_at = p_ends_at,
         venue = btrim(p_venue), directions = p_directions,
         description = case when p_description is null then e.description
                            else public.clean_description(p_description) end,
         venue_place_id = case when p_venue_place_id is null then e.venue_place_id
                               else nullif(p_venue_place_id, '') end
   where id = p_id;

  update public.driver_legs
     set departure_from = departure_from + (case direction when 'outbound' then v_start_shift else v_end_shift end),
         departure_to = departure_to + (case direction when 'outbound' then v_start_shift else v_end_shift end)
   where event_id = p_id;

  if cardinality(v_removed) > 0 then
    delete from public.driver_legs where event_id = p_id and direction = any (v_removed);
    delete from public.passenger_legs where event_id = p_id and direction = any (v_removed);
    -- Sans plus aucun trajet, la personne n'est plus inscrite.
    delete from public.participants where event_id = p_id and directions <@ v_removed;
    update public.participants
       set directions = array(select dir from unnest(directions) as dir where not (dir = any (v_removed)))
     where event_id = p_id;
  end if;
end
$$;

-- L'aperçu (lien reçu) : la ville du lieu s'ajoute (identifiant de la liste de l'appli). Le reste est inchangé.
create or replace function public.event_preview(p_id text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  e public.events%rowtype;
  v_first text;
begin
  perform public.require_user();
  select * into e from public.events where id = p_id;
  if not found then
    return null;
  end if;
  v_first := case when 'outbound' = any (e.directions) then 'outbound' else 'return' end;
  return jsonb_build_object(
    'id', e.id,
    'type', e.type,
    'title', e.title,
    'starts_at', e.starts_at,
    'ends_at', e.ends_at,
    'venue', e.venue,
    'country', e.country,
    'directions', to_jsonb(e.directions),
    'organizer_name', e.organizer_name,
    'description', e.description,
    'venue_place_id', e.venue_place_id,
    'guests_count', coalesce((select sum(p.party_size) from public.participants p where p.event_id = e.id), 0),
    'seats_offered', coalesce(
      (select sum(l.total_seats) from public.driver_legs l where l.event_id = e.id and l.direction = v_first), 0),
    -- Identifiants de lieux seulement, jamais de nom : l'appli les traduit avec sa liste.
    'zones', coalesce(
      (select jsonb_agg(jsonb_build_object('place_id', z.zone_place_id, 'count', z.n)
                        order by z.n desc, z.zone_place_id)
         from (select p.zone_place_id, sum(p.party_size) as n
                 from public.participants p where p.event_id = e.id and p.zone_place_id is not null
                group by p.zone_place_id) z),
      '[]'::jsonb)
  );
end
$$;

revoke all on function public.create_event(text, text, text, timestamptz, timestamptz, text, text, text[], text, text, text)
  from public, anon;
grant execute on function public.create_event(text, text, text, timestamptz, timestamptz, text, text, text[], text, text, text)
  to authenticated;
revoke all on function public.update_event(text, text, text, timestamptz, timestamptz, text, text[], text, text)
  from public, anon;
grant execute on function public.update_event(text, text, text, timestamptz, timestamptz, text, text[], text, text)
  to authenticated;

commit;
