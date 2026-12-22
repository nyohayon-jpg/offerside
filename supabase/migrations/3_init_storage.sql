-- Private file storage for uploaded offers.
-- public = false: a file can't be opened by its address alone. The app asks Supabase
-- for a temporary link, and Supabase gives one only to the file's owner.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'offer-files', 'offer-files', false,
  5242880, -- 5 MB
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Every file is saved as  USER_ID/OFFER_FILE_NAME.  The rules compare the folder name
-- with the signed-in user's ID.
create policy "Users can view own offer files"
on storage.objects for select to authenticated
using (bucket_id = 'offer-files' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can upload own offer files"
on storage.objects for insert to authenticated
with check (bucket_id = 'offer-files' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can delete own offer files"
on storage.objects for delete to authenticated
using (bucket_id = 'offer-files' and (storage.foldername(name))[1] = auth.uid()::text);
