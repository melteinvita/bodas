-- Isolated private bucket for sanitized CORE collective photographs only.
-- Existing bucket and policies are not changed.
INSERT INTO storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
VALUES ('melte-core-photos-v1','melte-core-photos-v1',false,5000000,ARRAY['image/jpeg']);
-- Fail closed for direct browser clients even if a future permissive policy is added.
CREATE POLICY melte_core_no_direct_browser ON storage.objects AS RESTRICTIVE FOR ALL TO anon,authenticated
USING (bucket_id <> 'melte-core-photos-v1')
WITH CHECK (bucket_id <> 'melte-core-photos-v1');
