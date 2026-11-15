
-- 1. Tornar o bucket público
UPDATE storage.buckets
SET public = true
WHERE id = 'project-photos';

-- 2. Leitura pública das imagens
DROP POLICY IF EXISTS "project-photos: leitura pública"
ON storage.objects;

CREATE POLICY "project-photos: leitura pública"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'project-photos');

-- 3. Upload para usuários autenticados
DROP POLICY IF EXISTS "project-photos: upload proprietário"
ON storage.objects;

CREATE POLICY "project-photos: upload proprietário"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'project-photos');

-- 4. Exclusão para usuários autenticados
DROP POLICY IF EXISTS "project-photos: delete proprietário"
ON storage.objects;

CREATE POLICY "project-photos: delete proprietário"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'project-photos');
