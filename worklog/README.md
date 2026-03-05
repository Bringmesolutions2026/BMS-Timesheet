# ⏱ WorkLog — Delivery Driver Timesheet App

A mobile-first web app for delivery teams to log daily shift hours. Built with **Next.js 14 + Supabase**.

---

## ✅ Features

- **Employee login** — email + password via Supabase Auth
- **Daily shift form** — date, team member, start/finish time, photo upload, heavy lifts counter, notes
- **Auto-calculations** — hours worked, heavy lift bonus hours, total paid hours
- **Weekly summary** — employees can view their own history
- **Admin dashboard** — view all staff submissions, filter by employee/date, photo viewer, edit notes, delete entries
- **Manage staff** — admin can add/remove employee accounts
- **Manage team members** — admin controls the dropdown list
- **CSV export** — full detail or weekly payroll summary
- **PWA ready** — installs to phone home screen like an app

---

## 🚀 Quick Setup (30 minutes)

### Step 1 — Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Click **New Project**, fill in name and database password
3. Wait ~2 minutes for it to spin up
4. Go to **Settings → API** and copy:
   - `Project URL`
   - `anon / public` key
   - `service_role` key (keep this secret!)

---

### Step 2 — Run Database Migrations

In your Supabase project, go to **SQL Editor** and run each file in order:

1. `supabase/migrations/001_create_profiles.sql`
2. `supabase/migrations/002_create_team_members.sql`
3. `supabase/migrations/003_create_shifts.sql`
4. `supabase/migrations/004_rls_policies.sql`
5. `supabase/migrations/005_storage_bucket.sql`

Copy the contents of each file and paste + run in the SQL Editor.

---

### Step 3 — Create the Admin Account

1. In Supabase, go to **Authentication → Users**
2. Click **Add User → Create New User**
3. Enter your admin email and password
4. Click **Create User**
5. Copy the User's **UUID** from the users list
6. In **SQL Editor**, run:

```sql
-- Replace the UUID and name with your details
INSERT INTO public.profiles (id, full_name, role, is_active)
VALUES ('YOUR-UUID-HERE', 'Your Name', 'admin', true)
ON CONFLICT (id) DO UPDATE SET role = 'admin';
```

---

### Step 4 — Configure Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

---

### Step 5 — Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

### Step 6 — Deploy to Vercel (free)

1. Push this folder to a GitHub repository
2. Go to [vercel.com](https://vercel.com) and click **New Project**
3. Import your GitHub repo
4. Under **Environment Variables**, add the same 3 variables from `.env.local`
5. Click **Deploy**

Vercel gives you a live URL instantly (e.g. `worklog-yourname.vercel.app`).
Share that URL with your drivers — no app store needed, works on any phone.

---

## 📱 Installing on Phone (PWA)

**iPhone:** Open the URL in Safari → tap Share → "Add to Home Screen"  
**Android:** Open in Chrome → tap menu → "Add to Home Screen" / "Install App"

---

## 👤 Adding Employees (after deploy)

1. Log in as admin
2. Go to **Staff Accounts** tab
3. Enter employee's full name, email, and a temporary password
4. Share the URL + their credentials — they can change password in Account settings

---

## 📊 Admin Default PIN

There is no PIN system in this version — login is email + password via Supabase Auth.  
The admin account is set by role in the database (see Step 3 above).

---

## 🗂 Project Structure

```
worklog/
├── app/
│   ├── login/          # Login page
│   ├── dashboard/      # Employee shift form
│   ├── history/        # Employee week summary
│   ├── account/        # Change password
│   ├── admin/          # Admin dashboard
│   │   ├── employees/  # Manage staff accounts
│   │   ├── team-members/ # Manage dropdown
│   │   └── export/     # CSV export
│   └── api/
│       ├── admin/      # Create/toggle users
│       └── export/     # CSV generation
├── components/
│   ├── ui/             # BottomNav
│   ├── forms/          # ShiftForm
│   └── admin/          # Admin UI components
├── lib/supabase/       # Supabase client + server helpers
├── supabase/migrations/ # SQL files to run in Supabase
└── middleware.ts       # Auth + role-based routing
```

---

## 🎨 Design

- **Dark theme** — navy background `#0A0F1A`, card `#1A2235`
- **Primary colour** — orange `#F97316`
- **Fonts** — Bebas Neue (headings) + DM Sans (body) via Google Fonts
- **Mobile-first** — large tap targets, simple forms, fast submission

---

## ⚙️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 App Router |
| Styling | Tailwind CSS |
| Auth | Supabase Auth |
| Database | Supabase PostgreSQL |
| Storage | Supabase Storage |
| Deploy | Vercel |
| Export | csv-stringify |

---

Built for delivery teams. Designed for speed. 🚚
