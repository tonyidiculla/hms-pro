# Supabase Storage Setup

This guide explains how to set up file storage for organization assets (logos, certificates, etc.).

## Prerequisites

- Supabase project created
- Environment variables configured in `.env`:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `SUPABASE_SERVICE_ROLE_KEY`

## Quick Setup

Run the automated setup script:

```bash
npm run setup:storage
```

This will:
1. Check if the `organization-assets` bucket exists
2. Create the bucket if it doesn't exist
3. Configure bucket settings (public, 10MB limit, allowed file types)
4. Test upload functionality

## Manual Setup (Alternative)

If you prefer to set up manually via Supabase Dashboard:

1. Go to your Supabase project dashboard
2. Navigate to **Storage** in the left sidebar
3. Click **New bucket**
4. Configure the bucket:
   - **Name**: `organization-assets`
   - **Public bucket**: ✅ Yes (checked)
   - **File size limit**: 10485760 (10MB)
   - **Allowed MIME types**:
     - `image/jpeg`
     - `image/jpg`
     - `image/png`
     - `image/svg+xml`
     - `image/webp`
     - `application/pdf`
     - `application/msword`
     - `application/vnd.openxmlformats-officedocument.wordprocessingml.document`
5. Click **Save**

## Bucket Structure

Files are organized by organization and type:

```
organization-assets/
├── {org-id}/
│   ├── logos/
│   │   └── {timestamp}-{random}.{ext}
│   └── certificates/
│       └── {timestamp}-{random}.{ext}
└── temp-{timestamp}/
    ├── logos/
    └── certificates/
```

## Supported File Types

### Logos
- JPEG/JPG (`.jpg`, `.jpeg`)
- PNG (`.png`)
- SVG (`.svg`)
- WebP (`.webp`)
- **Max size**: 5MB

### Certificates
- PDF (`.pdf`)
- JPEG/JPG (`.jpg`, `.jpeg`)
- PNG (`.png`)
- Word documents (`.doc`, `.docx`)
- **Max size**: 10MB

## Security & Permissions

The bucket is configured as **public** to allow easy access to organization logos and certificates. Files are organized by organization ID to maintain logical separation.

### Access Control
- Upload: Authenticated users only (handled by application)
- Download: Public (anyone with the URL)
- Delete: Service role only

## Testing

After setup, test the upload functionality:

1. Navigate to `/organization/new`
2. Try uploading a logo or certificate
3. Verify the file appears in the preview
4. Check Supabase Storage dashboard to see the uploaded file

## Troubleshooting

### Error: "Bucket not found"
**Solution**: Run `npm run setup:storage` to create the bucket.

### Error: "File size too large"
**Solution**: Ensure files are under the size limits (5MB for logos, 10MB for certificates).

### Error: "Invalid file type"
**Solution**: Only upload supported file types listed above.

### Files not appearing
1. Check Supabase Storage dashboard
2. Verify bucket name is `organization-assets`
3. Ensure bucket is set to public
4. Check browser console for errors

## Storage Policies

The application uses the following RLS policies for storage:

```sql
-- Allow authenticated users to upload
CREATE POLICY "Allow authenticated uploads"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'organization-assets');

-- Allow public reads
CREATE POLICY "Allow public reads"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'organization-assets');

-- Allow service role to delete
CREATE POLICY "Allow service role deletes"
ON storage.objects FOR DELETE
TO service_role
USING (bucket_id = 'organization-assets');
```

## Cleanup

To remove old temporary files (optional):

```bash
# Files in temp-* folders can be safely deleted after organization creation
# This can be automated with a cron job or cloud function
```

## Cost Considerations

Supabase Storage pricing (as of 2024):
- **Free tier**: 1GB storage
- **Pro tier**: 100GB storage included
- **Enterprise**: Custom limits

Monitor your usage in the Supabase dashboard under **Settings > Usage**.
