import type { Request, Response, NextFunction } from 'express'
import { createClient } from '@supabase/supabase-js'

// Cliente Supabase com service_role (somente servidor)
const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization
  const token = authHeader?.split(' ')[1]

  if (!token) {
    res.status(401).json({ error: 'Token não fornecido' })
    return
  }

  const { data, error } = await supabase.auth.getUser(token)

  if (error || !data?.user) {
    res.status(401).json({ error: 'Token inválido' })
    return
  }

  ;(req as any).user = data.user

  next()
}
