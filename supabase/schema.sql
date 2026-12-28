-- Run this SQL once in Supabase Dashboard -> SQL Editor -> New query

create table if not exists public.deadlines (
  id text primary key,
  exam_name text not null,
  conducting_body text not null,
  category text not null check (category in ('Central Govt', 'Banking', 'State Exams', 'Scholarships', 'Internships')),
  start_date date not null,
  last_date date not null,
  qualification text not null,
  official_url text not null,
  admit_card_url text,
  fee_summary text not null default 'See official notification',
  vacancies text,
  preset_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.deadlines enable row level security;

-- Explicit table grants required for API access
grant usage on schema public to anon, authenticated;
grant select on table public.deadlines to anon, authenticated;
grant insert, update, delete on table public.deadlines to authenticated;

-- Public read access for all visitors
drop policy if exists "Public can read deadlines" on public.deadlines;
create policy "Public can read deadlines"
  on public.deadlines
  for select
  to anon, authenticated
  using (true);

-- Only logged-in admin users can insert / update / delete
drop policy if exists "Authenticated can insert deadlines" on public.deadlines;
create policy "Authenticated can insert deadlines"
  on public.deadlines
  for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated can update deadlines" on public.deadlines;
create policy "Authenticated can update deadlines"
  on public.deadlines
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can delete deadlines" on public.deadlines;
create policy "Authenticated can delete deadlines"
  on public.deadlines
  for delete
  to authenticated
  using (true);

-- Initial seed entries
insert into public.deadlines (id, exam_name, conducting_body, category, start_date, last_date, qualification, official_url, fee_summary, vacancies, preset_id)
values
  ('ssc-gd-2027', 'SSC GD Constable 2027', 'Staff Selection Commission', 'Central Govt', '2026-12-01', '2026-12-31', '10th Pass (Matriculation)', 'https://ssc.gov.in', '₹100 (SC/ST/Women Exempt)', '39,000+ Posts', 'ssc-cgl-chsl'),
  ('nsp-post-matric-2026', 'NSP Post-Matric Scholarship', 'National Scholarship Portal (Govt of India)', 'Scholarships', '2026-11-15', '2026-12-30', 'Class 11 to PhD Students', 'https://scholarships.gov.in', 'Free Application', null, null),
  ('sbi-clerk-2027', 'SBI Junior Associate (Clerk) 2027', 'State Bank of India', 'Banking', '2026-12-15', '2027-01-08', 'Any Graduation', 'https://sbi.co.in/careers', '₹750 (SC/ST/PwBD Nil)', '8,500+ Posts', 'ibps-sbi'),
  ('niti-aayog-intern', 'NITI Aayog Student Internship Scheme', 'NITI Aayog, Govt of India', 'Internships', '2027-01-01', '2027-01-10', 'UG (4th sem+) / PG / Research Scholars', 'https://workforindia.niti.gov.in', 'Free • Unpaid Govt Certificate', null, null),
  ('ibps-so-2027', 'IBPS Specialist Officer (SO) XVII', 'Institute of Banking Personnel Selection', 'Banking', '2026-12-10', '2027-01-12', 'Graduate / B.Tech / MBA / LLB', 'https://www.ibps.in', '₹850 (SC/ST/PwBD ₹175)', '1,250 Posts', 'ibps-sbi'),
  ('aicte-internship-2027', 'AICTE National Winter Internship Drive', 'All India Council for Technical Education', 'Internships', '2026-12-12', '2027-01-15', 'UG / PG Students (All Streams)', 'https://internship.aicte-india.org', 'Free • Stipend up to ₹15,000/mo', null, null),
  ('mppsc-pre-2027', 'MPPSC State Service Exam 2027', 'MP Public Service Commission', 'State Exams', '2026-12-20', '2027-01-19', 'Any Graduation', 'https://mppsc.mp.gov.in', '₹500 (MP Reserved ₹250)', '280+ Posts', 'mppsc'),
  ('pm-yasasvi-2027', 'PM YASASVI Scholarship Scheme', 'Ministry of Social Justice & Empowerment', 'Scholarships', '2026-12-05', '2027-01-20', 'OBC / EBC / DNT Students (Class 9–12)', 'https://yet.nta.ac.in', 'Free • Up to ₹1.25 Lakh/yr', null, null),
  ('rrb-ntpc-2027', 'RRB NTPC Graduate & UG Posts', 'Railway Recruitment Board', 'Central Govt', '2026-12-18', '2027-01-25', '12th Pass / Graduation', 'https://www.rrbapply.gov.in', '₹500 (Refundable ₹400 after CBT)', '11,558 Posts', 'rrb-ntpc'),
  ('uppsc-ro-aro-2027', 'UPPSC RO / ARO Prelims 2027', 'UP Public Service Commission', 'State Exams', '2027-01-10', '2027-02-10', 'Graduation + O-Level (for ARO)', 'https://uppsc.up.nic.in', '₹125 (SC/ST ₹65)', '411 Posts', 'uppsc'),
  ('upsc-cse-2027', 'UPSC Civil Services (IAS/IPS) 2027', 'Union Public Service Commission', 'Central Govt', '2027-01-20', '2027-02-11', 'Any Graduation', 'https://upsconline.nic.in', '₹100 (SC/ST/Women Exempt)', '1,000+ Expected', 'upsc-cse'),
  ('ssc-chsl-2027', 'SSC CHSL (10+2) Tier-I 2027', 'Staff Selection Commission', 'Central Govt', '2027-02-02', '2027-03-04', '12th Pass (Any Stream)', 'https://ssc.gov.in', '₹100 (SC/ST/Women Exempt)', '3,700+ Expected', 'ssc-cgl-chsl')
on conflict (id) do nothing;
