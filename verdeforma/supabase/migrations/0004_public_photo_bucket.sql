
-- 1. Manter o bucket privado (apenas autenticados acessam)
UPDATE storage.buckets
SET public = false
WHERE id = 'project-photos';

-- 2. Remover política pública antiga, se existir
DROP POLICY IF EXISTS "project-photos: leitura pública"
ON storage.objects;

-- 3. Leitura restrita ao dono da pasta (cada usuário acessa só suas fotos)
CREATE POLICY "project-photos: leitura do dono"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'project-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- 4. Upload restrito ao dono da pasta
DROP POLICY IF EXISTS "project-photos: upload proprietário"
ON storage.objects;

CREATE POLICY "project-photos: upload do dono"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'project-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- 5. Atualização restrita ao dono da pasta
DROP POLICY IF EXISTS "project-photos: delete proprietário"
ON storage.objects;

CREATE POLICY "project-photos: atualização do dono"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'project-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- 6. Exclusão restrita ao dono da pasta
DROP POLICY IF EXISTS "project-photos: delete proprietário"
ON storage.objects;

CREATE POLICY "project-photos: exclusão do dono"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'project-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
