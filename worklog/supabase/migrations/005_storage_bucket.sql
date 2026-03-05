-- 005_storage_bucket.sql
-- Run in Supabase SQL Editor

-- Create the storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('shift-photos', 'shift-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload to their own folder
DROP POLICY IF EXISTS "shift_photos_upload" ON storage.objects;
CREATE POLICY "shift_photos_upload"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'shift-photos'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Allow authenticated users to read all photos (admin needs this)
DROP POLICY IF EXISTS "shift_photos_select" ON storage.objects;
CREATE POLICY "shift_photos_select"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'shift-photos' AND auth.uid() IS NOT NULL);

-- Allow update/replace for same user
DROP POLICY IF EXISTS "shift_photos_update" ON storage.objects;
CREATE POLICY "shift_photos_update"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'shift-photos'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
