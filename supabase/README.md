# Supabase 登入與雲端同步設定

OceanLens 使用 Supabase Auth（Email / Password）與一個 `user_state` 資料表，同步：

- 收藏物種（`favorites`）
- AI 科普對話（`chat_history`）

未設定 Supabase 時，收藏與對話仍以 `localStorage` 存在本機，其他功能不受影響。

## 1. 建立 Supabase 專案

1. 到 [supabase.com](https://supabase.com) 建立專案。
2. 到 **Project Settings → API**，記下：
   - **Project URL**
   - **anon public key**

> 不要使用 `service_role` key 或資料庫密碼在瀏覽器端。Anon key 是公開的用戶端金鑰，資料權限由 Row Level Security 控管。

## 2. 執行資料表 SQL

到 **SQL Editor → New query**，貼上並執行 [`schema.sql`](./schema.sql)。

它會建立 `public.user_state`、啟用 RLS，並只允許已登入使用者讀寫 `user_id = auth.uid()` 的那一列。

## 3. 設定 Auth

到 **Authentication → Providers → Email**：

- 開啟 Email provider。
- 若想用最簡單的流程測試，可關閉 **Confirm email**，註冊後即可直接登入。
- 若保留 **Confirm email**，使用者在註冊後會收到確認信；點擊後會導回 `/account` 並自動完成登入。

到 **Authentication → URL Configuration**：

- Site URL：`https://oceanlens-zeta.vercel.app`
- Redirect URLs：加入 `https://oceanlens-zeta.vercel.app/account`
- 若也要在本機測試，加入 `http://localhost:5173/account`

SMTP 未自訂時，Supabase 內建郵件服務的寄送次數有限；若收不到確認信，可在開發／示範期間先關閉 Confirm email。

## 4. 設定環境變數

### Vercel（正式站）

Project → **Settings → Environment Variables**，新增：

```bash
VITE_SUPABASE_URL=https://你的專案.supabase.co
VITE_SUPABASE_ANON_KEY=你的 anon public key
```

設定 **Production**（可一併設定 Preview），存檔後 **Redeploy**。

### 本機

在專案根目錄建立 `.env.local`（已被 gitignore）：

```bash
VITE_SUPABASE_URL=https://你的專案.supabase.co
VITE_SUPABASE_ANON_KEY=你的 anon public key
```

`npm run dev` 可測試登入與本機資料；但 Vite dev server 不會執行 `/api/chat`，所以 AI API 仍會走示範模式。

## 5. 驗證

1. 開啟 `/account`，建立帳號並登入。
2. 在物種頁按愛心、到 `/ai` 問一題。
3. 狀態應顯示「已同步」，下拉到「上次同步」時間。
4. 用無痕視窗登入同一帳號，收藏與對話應會出現。
5. 登出後，本機資料仍保留；再次登入時會依同步規則套用雲端版本或合併。

## 同步規則

- **第一次**在這個瀏覽器登入此帳號：合併本機資料與雲端資料（收藏取聯集、對話依訊息 id 去重），再上傳合併結果。
- 之後登入：以雲端為準；若本機在登出期間有變更，會偵測到本機時間戳較新並上傳本機版本。
- 登入期間的收藏／對話變更會在約 0.5 秒 debounce 後自動儲存。
- 帳號頁的「立即同步」會重新執行合併／比對流程。
- 目前是快照式同步（非即時 Realtime）；不同裝置同時修改時，以最後儲存的版本為準，重新整理或按「立即同步」可拉取最新資料。
- 若在這台裝置登入**另一個帳號**，系統不會把前一個帳號的本機資料混入新帳號；會改用新帳號的雲端資料（沒有雲端資料則以空白開始）。
