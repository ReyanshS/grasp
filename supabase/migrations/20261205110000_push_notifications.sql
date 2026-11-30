-- Push notifications (opt-in) and more live updates.
--
-- push_subscriptions: one row per device that turned notifications on. Written only through
--   save_push_subscription / delete_push_subscription, so a phone shared by two students always
--   belongs to whoever turned notifications on last (never to both).
-- push_sent: what the server has already sent (e.g. 'turn:<roleplay>:<n>'), so retries and repeated
--   calls never notify twice. Server only.
--
-- Notifications are sent by the server (app/api/notify/...) with the secret key, only to:
--   * the partner whose turn it now is (invite, accepted, turn sent), and
--   * members of a group a recording was shared with (once per group per day per member),
-- never across a block.

create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  -- Only real browser push services, so the server never posts to an address a client made up.
  constraint push_subscriptions_endpoint_service check (
    endpoint ~ '^https://([a-z0-9-]+\.)*(fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)/'
  ),
  constraint push_subscriptions_keys_length check (length(p256dh) between 40 and 200 and length(auth) between 10 and 100)
);
create index push_subscriptions_user_idx on public.push_subscriptions (user_id);

create table public.push_sent (
  key text primary key,
  created_at timestamptz not null default now()
);
create index push_sent_created_idx on public.push_sent (created_at);

alter table public.push_subscriptions enable row level security;
alter table public.push_sent enable row level security;

revoke all on public.push_subscriptions, public.push_sent from anon, authenticated;
-- Students can see their own devices (to show "on" in settings). No direct writes.
grant select on public.push_subscriptions to authenticated;

create policy "Users read their own push subscriptions"
  on public.push_subscriptions for select to authenticated
  using (user_id = (select auth.uid()));

-- Turns notifications on for this device. If another account had this device, it moves to the caller.
create function public.save_push_subscription(p_endpoint text, p_p256dh text, p_auth text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
begin
  if me is null then
    raise exception 'Not signed in.' using errcode = '42501';
  end if;

  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth)
    values (me, p_endpoint, p_p256dh, p_auth)
    on conflict (endpoint) do update
      set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, created_at = now();

  -- At most 10 devices per student: drop the oldest.
  delete from public.push_subscriptions s
    where s.user_id = me
      and s.id not in (
        select id from public.push_subscriptions where user_id = me order by created_at desc limit 10
      );
end;
$$;

-- Turns notifications off for this device (only if it belongs to the caller).
create function public.delete_push_subscription(p_endpoint text)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  delete from public.push_subscriptions
  where endpoint = p_endpoint and user_id = (select auth.uid());
$$;

revoke execute on function public.save_push_subscription(text, text, text) from public, anon;
revoke execute on function public.delete_push_subscription(text) from public, anon;
grant execute on function public.save_push_subscription(text, text, text) to authenticated;
grant execute on function public.delete_push_subscription(text) to authenticated;

-- Friend requests and accepts show up live. Only INSERT/UPDATE are listened to (RLS-checked).
alter publication supabase_realtime add table public.friendships;
