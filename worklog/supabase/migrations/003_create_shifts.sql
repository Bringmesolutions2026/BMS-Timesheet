-- 003_create_shifts.sql

CREATE TABLE IF NOT EXISTS public.shifts (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  date             date NOT NULL,
  employee_name    text NOT NULL,
  team_member      text NOT NULL,
  start_time       time NOT NULL,
  finish_time      time NOT NULL,
  hours_worked     numeric(5,2) NOT NULL DEFAULT 0,
  heavy_lifts      integer NOT NULL DEFAULT 0,
  heavy_lift_hours numeric(5,2) NOT NULL DEFAULT 0,
  total_paid_hours numeric(5,2) NOT NULL DEFAULT 0,
  photo_url        text,
  photo_path       text,
  notes            text,
  submitted_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, date)
);
