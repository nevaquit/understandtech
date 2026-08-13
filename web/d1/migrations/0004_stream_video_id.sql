-- Optional Cloudflare Stream UID per lesson (signed server-side; never expose raw ID in HTML).
ALTER TABLE lessons ADD COLUMN stream_video_id TEXT;
