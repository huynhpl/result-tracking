# Quickstart: Student Result Lookup System

**Feature**: 001-student-result-lookup
**Date**: 2026-06-12

This guide validates that the system works end-to-end after setup or after a
significant change. Follow each step in order — a failure at any step indicates
a broken flow.

---

## Prerequisites

- Node.js 20+ installed
- Netlify CLI installed (`npm i -g netlify-cli`)
- A Supabase project created (free tier) with `SUPABASE_URL` and `SUPABASE_ANON_KEY`
- A `.env` file at repo root containing:
  ```
  SUPABASE_URL=https://<your-project>.supabase.co
  SUPABASE_ANON_KEY=<your-anon-key>
  SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
  JWT_SECRET=<random-32-char-string>
  ```
- Database migrations applied (see `supabase/migrations/`)

---

## 1. Install & Run Locally

```bash
npm install
netlify dev
```

App opens at `http://localhost:8888`. Netlify Functions are available at
`http://localhost:8888/api/*`.

---

## 2. Student Login Flow

1. Open `http://localhost:8888` in browser.
2. Select **Sinh viên** (Student) tab on the login page.
3. Enter a student code present in the database (e.g. `B25DCTV015`) and date
   of birth `31/07/2007`.
4. Click **Đăng nhập**.
5. **Expected**: Redirected to the student result list showing at least one
   semester's results with all score columns visible.
6. **Verify**: The URL shows `/student/results`, no admin controls are visible.

---

## 3. Student Login — Wrong Credentials

1. On the login page, enter student code `B25DCTV015` with date of birth
   `01/01/2000` (wrong).
2. Click **Đăng nhập**.
3. **Expected**: Error message displayed; page stays on login; no redirect.

---

## 4. Admin Login Flow

1. Select **Giảng viên** tab on the login page.
2. Enter username `admin` and password `admin`.
3. Click **Đăng nhập**.
4. **Expected**: Redirected to the admin dashboard showing the result management
   table with CRUD controls and the Import button.

---

## 5. Manual Result Entry

1. As admin, navigate to a credit class (e.g. `RIPT1320-20252-01`).
2. Click **Thêm kết quả** (Add result).
3. Fill in all score fields. Enter `11` in the **Điểm** field.
4. **Expected**: Validation error shown; record NOT saved.
5. Correct **Điểm** to `8` and submit.
6. **Expected**: New row appears in the result list immediately.

---

## 6. Excel Import

1. As admin, click **Import Excel**.
2. Upload `Biểu mẫu nhập điểm CHUNG lớp RIPT1320-20252-01.xlsx`.
3. **Expected**:
   - Import summary appears: total rows, accepted count, rejected count.
   - All valid rows appear in the credit class result list.
   - Any rejected rows show a per-row error reason.

---

## 7. Edit & Delete

1. As admin, click **Sửa** (Edit) on any result row.
2. Change the **GPA** value and save.
3. **Expected**: Updated value shown immediately.
4. Click **Xóa** (Delete) on the same row.
5. **Expected**: Row removed from the list; it no longer appears in the student
   view when logged in as that student.

---

## 8. Grade Distribution Chart

1. As admin, navigate to **Thống kê** (Statistics).
2. Select a subject (e.g. `RIPT1320`).
3. **Expected**: Bar chart shows grade band distribution with count and
   percentage labels.
4. Change the filter to a specific credit class.
5. **Expected**: Chart updates to show distribution for that class only.

---

## 9. Session Expiry (manual verification)

1. Log in as a student.
2. In browser DevTools → Application → Cookies, find `rt_session`.
3. Verify `Max-Age` is set to `1800` (30 minutes).
4. (Optional) Manually expire the cookie and reload — **Expected**: redirected
   back to login page.

---

## 10. Deploy to Netlify

```bash
netlify deploy --prod
```

1. Confirm build completes without errors.
2. Open the deployed URL and repeat steps 2–8 against the production site.
3. Verify environment variables are set in **Netlify → Site settings → Env vars**.
