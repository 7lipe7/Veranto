import 'dotenv/config'
import express from 'express'
import cors from 'cors'

const PORT = process.env.PORT ?? 3001

const app = express()
app.use(cors())
app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.listen(PORT, () => {
  console.log(`API VerdeForma rodando em http://localhost:${PORT}`)
})
