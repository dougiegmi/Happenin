-- ─── HAPPENIN' SUPABASE SCHEMA ───────────────────────────────────────
-- Run this in your Supabase SQL editor to set up all tables

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── PROFILES ─────────────────────────────────────────────────────────
create table if not exists profiles (
  id uuid default uuid_generate_v4() primary key,
  email text unique not null,
  name text,
  subscription_status text default 'free' check (subscription_status in ('free', 'pro')),
  stripe_customer_id text,
  rsvp_count_this_month int default 0,
  favorite_count_this_month int default 0,
  month_reset_date date default date_trunc('month', current_date),
  created_at timestamptz default now()
);

-- ─── EVENTS ───────────────────────────────────────────────────────────
create table if not exists events (
  id text primary key,
  title text not null,
  description text,
  event_type text check (event_type in ('music','sports','networking','nightlife','arts','outdoor','food_drink','tech','wellness','comedy')),
  start_date timestamptz not null,
  end_date timestamptz,
  location jsonb not null default '{}',
  price numeric default 0,
  image_url text,
  ticket_url text,
  host_name text,
  rsvp_count int default 0,
  tags text[] default '{}',
  source text default 'manual' check (source in ('manual','eventbrite','meetup','ticketmaster','facebook','other')),
  status text default 'published' check (status in ('draft','published','cancelled','completed')),
  is_external boolean default false,
  created_at timestamptz default now()
);

-- ─── RSVPS ────────────────────────────────────────────────────────────
create table if not exists rsvps (
  id uuid default uuid_generate_v4() primary key,
  event_id text not null references events(id) on delete cascade,
  user_email text not null,
  status text not null check (status in ('going','interested','cancelled')),
  created_at timestamptz default now(),
  unique(event_id, user_email)
);

-- ─── FAVORITES ────────────────────────────────────────────────────────
create table if not exists favorites (
  id uuid default uuid_generate_v4() primary key,
  event_id text not null references events(id) on delete cascade,
  user_email text not null,
  created_at timestamptz default now(),
  unique(event_id, user_email)
);

-- ─── FEEDBACK ─────────────────────────────────────────────────────────
create table if not exists feedback (
  id uuid default uuid_generate_v4() primary key,
  user_email text,
  type text check (type in ('bug','feature','general')),
  message text not null,
  page text,
  device text,
  status text default 'new' check (status in ('new','in_review','resolved')),
  created_at timestamptz default now()
);

-- ─── ROW LEVEL SECURITY ───────────────────────────────────────────────
alter table profiles enable row level security;
alter table events enable row level security;
alter table rsvps enable row level security;
alter table favorites enable row level security;
alter table feedback enable row level security;

-- Events: anyone can read published events
create policy "Public events are viewable by everyone"
  on events for select using (status = 'published');

-- RSVPs: users manage their own
create policy "Users can manage their own RSVPs"
  on rsvps for all using (true);

-- Favorites: users manage their own
create policy "Users can manage their own favorites"
  on favorites for all using (true);

-- Profiles: users manage their own
create policy "Users can manage their own profile"
  on profiles for all using (true);

-- Feedback: anyone can insert, only authenticated can read
create policy "Anyone can submit feedback"
  on feedback for insert using (true);

create policy "Anyone can read feedback"
  on feedback for select using (true);

create policy "Anyone can update feedback"
  on feedback for update using (true);

-- ─── SEED EVENTS ──────────────────────────────────────────────────────
insert into events (id, title, description, event_type, start_date, end_date, location, price, image_url, ticket_url, host_name, rsvp_count, tags, source, status, is_external) values
('evt-001', 'Young Professionals Happy Hour', 'Network with fellow young professionals over craft cocktails. Great vibes, no agenda — just good people.', 'networking', now() + interval '2 days', now() + interval '2 days' + interval '3 hours', '{"name":"Ballydoyle Irish Pub","address":"5157 Main St, Downers Grove, IL","lat":41.8084,"lng":-88.0118}', 0, 'https://images.unsplash.com/photo-1575037614876-c38a4d44f5b8?w=800', null, 'YP Chicago West', 42, '{"networking","happy hour","free","young professionals"}', 'manual', 'published', false),
('evt-002', 'Karaoke Night: Millennials Edition', 'Throwbacks only. 2000s hits, bad dancing, and great memories. 21+ event.', 'nightlife', now() + interval '3 days', now() + interval '3 days' + interval '4 hours', '{"name":"Sidebar Grille","address":"108 W Front St, Wheaton, IL","lat":41.8661,"lng":-88.1070}', 10, 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800', null, 'NightOut DuPage', 78, '{"karaoke","nightlife","millennials","21+"}', 'manual', 'published', false),
('evt-003', 'Riverwalk Fun Run 5K', 'Casual 5K along the Naperville Riverwalk. All paces welcome — strollers too!', 'outdoor', now() + interval '5 days', now() + interval '5 days' + interval '2 hours', '{"name":"Naperville Riverwalk","address":"500 W Jackson Ave, Naperville, IL","lat":41.7508,"lng":-88.1535}', 0, 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800', null, 'Naperville Run Club', 134, '{"running","outdoor","free","fitness"}', 'manual', 'published', false),
('evt-004', 'Farmers Market + Yoga', 'Start your morning with flow yoga then browse the farmers market. Mats provided.', 'wellness', now() + interval '7 days', now() + interval '7 days' + interval '3 hours', '{"name":"Lisle Farmers Market","address":"4733 Main St, Lisle, IL","lat":41.7959,"lng":-88.0923}', 0, 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800', null, 'Lisle Parks & Rec', 56, '{"yoga","wellness","farmers market","free","morning"}', 'manual', 'published', false),
('evt-005', 'Tech Meetup: AI Tools for Non-Engineers', 'No CS degree needed. Learn practical AI tools you can use this week at work.', 'tech', now() + interval '8 days', now() + interval '8 days' + interval '2 hours', '{"name":"Convene Coworking","address":"1901 S Meyers Rd, Oakbrook Terrace, IL","lat":41.8467,"lng":-87.9762}', 15, 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800', null, 'Chicago Tech Collective', 89, '{"tech","AI","networking","professionals"}', 'manual', 'published', false),
('evt-006', 'Singles Mixer: 25–38', 'Structured social mixer for singles. Icebreakers, speed mingling, and two complimentary drinks.', 'networking', now() + interval '10 days', now() + interval '10 days' + interval '3 hours', '{"name":"Tap House Grill","address":"74 N York St, Elmhurst, IL","lat":41.8997,"lng":-87.9401}', 25, 'https://images.unsplash.com/photo-1529543544282-ea669407fca3?w=800', null, 'Mixer Chicago', 61, '{"singles","mixer","dating","social"}', 'manual', 'published', false),
('evt-007', 'Comedy Night at the Improv', 'Local stand-up showcase featuring 6 comedians. Two drink minimum.', 'comedy', now() + interval '12 days', now() + interval '12 days' + interval '2 hours', '{"name":"Laugh Factory Chicago","address":"3175 N Broadway, Chicago, IL","lat":41.9368,"lng":-87.6456}', 20, 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=800', null, 'Laugh Factory', 112, '{"comedy","standup","nightlife","21+"}', 'manual', 'published', false),
('evt-008', 'Hiking at Waterfall Glen', 'Guided group hike through Waterfall Glen Forest Preserve. Moderate difficulty, 5 miles.', 'outdoor', now() + interval '14 days', now() + interval '14 days' + interval '3 hours', '{"name":"Waterfall Glen Forest Preserve","address":"Cass Ave, Darien, IL","lat":41.7473,"lng":-87.9726}', 0, 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=800', null, 'Suburban Hikers', 47, '{"hiking","outdoor","nature","free","fitness"}', 'manual', 'published', false),
('evt-009', 'Craft Beer Tasting: Local Breweries', 'Sample 12 local craft beers from 6 Illinois breweries. Food pairings included.', 'food_drink', now() + interval '16 days', now() + interval '16 days' + interval '3 hours', '{"name":"Two Brothers Roundhouse","address":"205 N Broadway, Aurora, IL","lat":41.7606,"lng":-88.3201}', 35, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800', null, 'Illinois Craft Beer Week', 93, '{"beer","food","social","21+"}', 'manual', 'published', false),
('evt-010', 'Pickup Basketball: 20s & 30s', 'Open run for 20s and 30s. All skill levels. Show up, run, repeat.', 'sports', now() + interval '1 days', now() + interval '1 days' + interval '2 hours', '{"name":"Wheaton Park District Gym","address":"1777 S Blanchard St, Wheaton, IL","lat":41.8467,"lng":-88.1098}', 0, 'https://images.unsplash.com/photo-1546519638405-a9d1476a2b69?w=800', null', null, 34, '{"basketball","sports","free","fitness","pickup"}', 'manual', 'published', false),
('evt-011', 'Open Mic Night', 'Monthly open mic — poetry, music, comedy, spoken word. All welcome. Sign up at the door.', 'arts', now() + interval '18 days', now() + interval '18 days' + interval '3 hours', '{"name":"Kindred Coffee","address":"301 W Jefferson Ave, Naperville, IL","lat":41.7721,"lng":-88.1489}', 0, 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800', null, 'Naperville Arts Council', 29, '{"open mic","arts","music","free","creative"}', 'manual', 'published', false),
('evt-012', 'Live Music at Ballydoyle', 'Local band night. Three acts, no cover before 9pm. Patio open weather permitting.', 'music', now() + interval '4 days', now() + interval '4 days' + interval '4 hours', '{"name":"Ballydoyle Irish Pub","address":"5157 Main St, Downers Grove, IL","lat":41.8084,"lng":-88.0118}', 0, 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800', null, 'Ballydoyle DG', 67, '{"live music","free","nightlife","local"}', 'manual', 'published', false),
('evt-013', 'Sip & Paint: Botanical Edition', 'Paint your own botanical print. All supplies included, wine and seltzers available.', 'arts', now() + interval '20 days', now() + interval '20 days' + interval '2 hours', '{"name":"The Palette Studio","address":"123 W Main St, St. Charles, IL","lat":41.9136,"lng":-88.3087}', 40, 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800', null, 'The Palette Studio', 24, '{"art","wine","social","painting"}', 'manual', 'published', false),
('evt-014', 'Rooftop Movie Night: The Dark Knight', 'Outdoor rooftop screening. BYO blankets, concessions available. Doors open at 7:30.', 'arts', now() + interval '22 days', now() + interval '22 days' + interval '3 hours', '{"name":"Oakbrook Center","address":"100 Oakbrook Center, Oak Brook, IL","lat":41.8497,"lng":-87.9521}', 12, 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800', null, 'Suburban Screens', 158, '{"movies","outdoor","rooftop","social"}', 'manual', 'published', false),
('evt-015', 'Morning Run Club: Tuesdays', 'Weekly 4-mile run through downtown Naperville. Coffee after at Kindred. All paces welcome.', 'outdoor', now() + interval '6 days', now() + interval '6 days' + interval '1 hours', '{"name":"Centennial Beach","address":"500 W Jackson Ave, Naperville, IL","lat":41.7518,"lng":-88.1541}', 0, 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=800', null, 'Naperville Run Club', 41, '{"running","free","morning","fitness","weekly"}', 'manual', 'published', false)
on conflict (id) do nothing;
