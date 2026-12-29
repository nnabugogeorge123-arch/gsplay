-- G'splay — seed the four showcase builds into public.projects.
-- Run supabase/schema.sql first, then this file in the Supabase SQL editor.
--
-- Replace the email below with the account you sign in with. user_id has to be
-- that user's auth.users id: the owner-only RLS policies key off auth.uid(), so
-- rows stamped with anyone else's id stay visible but never editable by you.
--
-- Re-running is safe — the upsert refreshes the same four ids in place.

do $$
declare
  owner_id uuid;
begin
  select id into owner_id from auth.users where email = 'you@studio.com';

  if owner_id is null then
    raise exception
      'No auth.users row for you@studio.com. Create the account first (Sign in -> Create account in the app, or Supabase -> Authentication), then edit the email in this script.';
  end if;

  insert into public.projects
    (id, user_id, title, category, summary, description, url, thumbnail, tags, is_sample, created_at)
  values
    (
      'sample-pitacua',
      owner_id,
      'Pitacua Laundry',
      'Webs',
      'On-demand pickup scheduling, live order tracking and subscription billing.',
      'End-to-end on-demand laundry pickup, live courier route tracking, and recurring subscription billing built for effortless mobile and desktop booking.',
      'https://pitacua-laundry.example.app',
      '',
      array['Next.js', 'Tailwind CSS', 'Stripe', 'Figma'],
      true,
      '2026-01-12T09:00:00.000Z'
    ),
    (
      'sample-nero',
      owner_id,
      'Nero Interio',
      'Webs',
      'Architectural interior studio portfolio with editorial spatial galleries.',
      'Bespoke architectural interior design studio showcase featuring spatial room galleries, material moodboards, and private consultation scheduling.',
      'https://nero-interio.example.app',
      '',
      array['React', 'GSAP', 'Headless CMS', 'Figma'],
      true,
      '2025-11-28T09:00:00.000Z'
    ),
    (
      'sample-app',
      owner_id,
      'Service Pro App',
      'APP',
      'Cross-platform crew app for job scheduling, proof-of-service and payouts.',
      'Field-operations companion app with offline job queues, camera proof-of-service capture, and payout reconciliation for hourly and route-based crews.',
      'https://service-pro-app.example.app',
      '',
      array['React Native', 'TypeScript', 'Expo', 'Motion'],
      true,
      '2025-10-06T09:00:00.000Z'
    ),
    (
      'sample-figma',
      owner_id,
      'GritCo Design System',
      'Figma Prototypes',
      'Token-driven component library and interactive Figma prototype kit.',
      'Comprehensive multi-product design system in Figma and Tailwind with contrast-verified tokens, interactive states, and accessible component kits.',
      'https://figma.com/design/gritco-design-system',
      '',
      array['Figma Variables', 'Tokens Studio', 'Tailwind CSS'],
      true,
      '2026-02-02T09:00:00.000Z'
    )
  on conflict (id) do update set
    user_id     = excluded.user_id,
    title       = excluded.title,
    category    = excluded.category,
    summary     = excluded.summary,
    description = excluded.description,
    url         = excluded.url,
    thumbnail   = excluded.thumbnail,
    tags        = excluded.tags,
    is_sample   = excluded.is_sample,
    created_at  = excluded.created_at;
end $$;

-- thumbnail is left blank on purpose: the seed array points at /images/*.jpg,
-- which are not in this repo, so the cards render the branded monogram panel
-- instead of requesting a 404. Paste a real screenshot URL into the app's edit
-- form (or update the column) once you have one.
--
-- is_sample = true keeps the "sample data" chip on the hero. Flip it when these
-- become your published builds:
--   update public.projects set is_sample = false where id like 'sample-%';

-- Same ordering the app reads with .order('created_at', { ascending: false }).
select id, title, category, url, tags, is_sample, created_at
from public.projects
order by created_at desc;