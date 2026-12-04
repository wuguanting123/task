# 專題五人團隊任務看板

專為五位專題組員（吳冠霆、吳岳庭、楊國恩、潘辰宇、鄭翼）設計的繁體中文任務追蹤看板，支援免登入視角切換、看板拖曳、手機快捷狀態切換、到期提醒，以及 **Supabase 即時同步 + localStorage 自動備援**。

## 功能特色

- **免登入快速切換視角**：頂部導覽列可直接點選 5 位成員名字切換視角，並自動記住上次選擇。
- **派發者與組員權限區分**：
  - **吳冠霆（派發者）**：可新增、編輯、刪除所有人的任務，並拖曳或切換任何任務狀態。
  - **其他組員（吳岳庭、楊國恩、潘辰宇、鄭翼）**：可檢視所有任務、開啟相關網址，並拖曳或點擊快捷按鈕更新自己負責任務的狀態（待辦 / 進行中 / 已完成）。
- **到期提醒標籤**：未完成任務在距離截止日 2 天內顯示黃色「即將到期」，逾期則顯示紅色「已逾期」。
- **成員篩選列**：支援「全部成員 / 只看我的任務」與依特定成員篩選，方便開會快速對進度。
- **開箱即用**：未設定 Supabase 環境變數時自動進入「本地預覽模式」（使用 `localStorage` 與 3 筆內建範例任務）。

## 本地啟動開發伺服器

```bash
npm install
npm run dev
```

## 3 步驟串接 Supabase 雲端即時同步

1. **建立專案並執行建表 SQL**
   前往 [Supabase](https://supabase.com/) 建立新專案後，開啟左側選單 **SQL Editor**，貼上並執行根目錄的 [`supabase_schema.sql`](./supabase_schema.sql)（將自動建立 `tasks` 資料表、開放團隊匿名讀寫政策並啟用 Realtime）。

2. **設定環境變數**
   在專案根目錄複製 `.env.example` 為 `.env`，並填入 Supabase 專案的 **Project URL** 與 **anon public key**（可在 Supabase 的 **Project Settings → API** 找到）：
   ```bash
   cp .env.example .env
   ```
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

3. **重新啟動前端**
   重新執行 `npm run dev`（或重新部署至 Vercel / Netlify 並設定相同環境變數），畫面右上角狀態標籤顯示為「雲端即時同步中」，即代表五位組員可跨裝置即時同步看板進度。
