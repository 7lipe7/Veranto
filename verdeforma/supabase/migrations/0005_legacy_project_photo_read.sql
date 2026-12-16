-- Mantém acesso às fotos já enviadas no formato antigo: <project_id>/<filename>.
CREATE POLICY "project-photos: leitura legado do dono"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'project-photos'
  AND (storage.foldername(name))[1] IN (
    SELECT id::text
    FROM public.projects
    WHERE owner_id = auth.uid()
  )
);
