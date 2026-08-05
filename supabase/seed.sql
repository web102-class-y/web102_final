-- Optional sample data so the feed isn't empty during your demo.
-- Run after schema.sql.

insert into public.posts (title, content, image_url, video_url, flag, upvotes, user_name)
values
  ('Where do I farm Aetherglass in Act 3?',
   'I have swept the Hollow Shore twice and only found two shards. Is there a better route, or is it locked behind the Tidewatch quest?',
   null, null, 'Question', 7, 'FrostboundVoyager204'),

  ('Notia 1.4 patch notes: my honest take',
   'The stamina rework is the biggest change nobody is talking about. Dodging out of a heavy attack now costs less than blocking it, which quietly buffs every light-armour build.',
   null, null, 'Opinion', 23, 'EmberlitScribe771'),

  ('Full beginner guide: your first 10 hours in Notia',
   E'1. Do not spend crystals before level 12.\n2. Unlock the Cartographer early — the map markers save hours.\n3. Save one Warden token for the Act 2 boss.',
   'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200', null, 'Guide', 41, 'AstralPathfinder318'),

  ('Frost-crit duelist build that clears the Spire solo',
   'Full breakdown of stats, rotation, and gear priority. Works from level 40 onward.',
   null, 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'Build', 15, 'CrimsonDuelist482'),

  ('Camera clips through the Sunken Cathedral floor',
   'Reproducible: sprint into the north pillar while the elevator is descending. Anyone else seeing this on PC?',
   null, null, 'Bug', 4, 'HollowArchivist663');

insert into public.comments (post_id, content, user_name)
select id, 'Tidewatch definitely raises the drop rate — do that first.', 'StormSentinel905'
from public.posts where title like 'Where do I farm Aetherglass%';

insert into public.comments (post_id, content, user_name)
select id, 'Agreed on the stamina change. Light armour feels like the default now.', 'LuckyDrifter512'
from public.posts where title like 'Notia 1.4 patch notes%';
