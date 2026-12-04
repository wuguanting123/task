-- 專題五人團隊任務看板 Supabase 資料表與即時同步設定

create extension if not exists "pgcrypto";

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  assignee text not null check (assignee in ('吳冠霆', '吳岳庭', '楊國恩', '潘辰宇', '鄭翼')),
  deadline date not null,
  url text not null default '',
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  completion_note text,
  completion_url text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 若為既有資料表升級，請執行以下 ALTER TABLE 指令新增完成成果欄位：
alter table public.tasks
  add column if not exists completion_note text,
  add column if not exists completion_url text,
  add column if not exists completed_at timestamptz;

-- 啟用 RLS，並允許免登入團隊看板透過 anon key 讀寫任務
alter table public.tasks enable row level security;

drop policy if exists "Allow anonymous full access for team kanban" on public.tasks;
create policy "Allow anonymous full access for team kanban"
  on public.tasks
  for all
  to anon, authenticated
  using (true)
  with check (true);

-- 啟用 Supabase Realtime 即時同步
alter publication supabase_realtime add table public.tasks;
