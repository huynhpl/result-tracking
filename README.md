# Result-Tracing — Hệ thống tra cứu kết quả thi

Ứng dụng web cho phép sinh viên tra cứu kết quả thi và giảng viên quản lý điểm.

## Tech Stack

- **Frontend**: React 18 + Vite + TypeScript + Recharts
- **API**: Netlify Functions (Node.js 20, TypeScript)
- **Database**: Supabase PostgreSQL
- **Deployment**: Netlify

## Cài đặt & Chạy local

### 1. Yêu cầu

- Node.js 20+
- Netlify CLI: `npm i -g netlify-cli`
- Tài khoản Supabase (free tier)

### 2. Cài dependencies

```bash
npm install
npm install --workspace=frontend
```

### 3. Cấu hình môi trường

```bash
cp .env.example .env
```

Điền các giá trị vào `.env`:

```
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
JWT_SECRET=<random-32-char-string>
```

### 4. Khởi tạo database

Chạy migration trên Supabase SQL Editor:

```sql
-- Copy nội dung từ supabase/migrations/001_initial_schema.sql
```

(Tuỳ chọn) Seed dữ liệu mẫu:

```sql
-- Copy nội dung từ supabase/seed.sql
```

### 5. Chạy dev server

```bash
npm run dev
# App chạy tại http://localhost:8888
```

## Tài khoản mặc định

| Loại | Tên đăng nhập | Mật khẩu / Ngày sinh |
|---|---|---|
| Giảng viên | `admin` | `admin` |
| Sinh viên | Mã SV (VD: `B25DCTV015`) | Ngày sinh (VD: `2007-07-31`) |

## Deploy lên Netlify

```bash
npm run deploy
```

Đảm bảo đã cấu hình các environment variables trong **Netlify → Site settings → Environment variables**.

## Cấu trúc dự án

```
frontend/          React + Vite SPA
netlify/functions/ Netlify serverless API
supabase/          Database migrations & seed
specs/             Feature specs, plan, tasks
```
