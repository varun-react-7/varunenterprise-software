-- ============================================
-- Supabase Storage Configuration
-- ============================================
-- Run this in Supabase SQL Editor to set up storage bucket

-- Create product-images bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'product-images',
    'product-images',
    true,
    5242880, -- 5MB limit
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- Storage Policies
-- ============================================

-- Allow authenticated users to upload to their own folder
CREATE POLICY "Users can upload own product images"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'product-images' AND
    auth.role() = 'authenticated' AND
    (storage.foldername(name))[1] = get_current_user_id()::TEXT
);

-- Allow authenticated users to update their own images
CREATE POLICY "Users can update own product images"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'product-images' AND
    auth.role() = 'authenticated' AND
    (storage.foldername(name))[1] = get_current_user_id()::TEXT
);

-- Allow authenticated users to delete their own images
CREATE POLICY "Users can delete own product images"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'product-images' AND
    auth.role() = 'authenticated' AND
    (storage.foldername(name))[1] = get_current_user_id()::TEXT
);

-- Allow public read access to product images
CREATE POLICY "Public can view product images"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

