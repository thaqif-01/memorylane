-- Give an organiser access to one event's dashboard.
--
-- 1. Create the organiser in Supabase: Authentication -> Users -> Add user
--    (email + password, tick "Auto Confirm User").
-- 2. Replace the email below with theirs, then run this file in the SQL editor.
--
-- Repeat with a different slug and email for every future customer. An
-- organiser only ever sees the events they are linked to here.

insert into public.event_organisers (event_id, user_id, role)
select e.id, u.id, 'owner'
from public.events e
cross join auth.users u
where e.slug = 'thaqif-aina'
  and lower(u.email) = lower('ORGANISER_EMAIL_HERE')
on conflict (event_id, user_id) do nothing
returning event_id, user_id, role;

-- No row returned? Check that the email matches the user you created and
-- that 01_thaqif_aina_event.sql has been run.
