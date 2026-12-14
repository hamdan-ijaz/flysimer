import fs from 'fs'
import path from 'path'

// Mirrors Laravel's `log` mail driver (the live server's actual MAIL_MAILER,
// confirmed against the VPS .env as of this migration - not yet a real
// provider). Swap this for a real SDK call once a provider is confirmed.
const LOG_PATH = path.join(process.cwd(), 'storage-logs', 'mail.log')

export async function sendMail({ to, subject, text }) {
  const mailer = process.env.MAIL_MAILER || 'log'

  if (mailer === 'log') {
    const entry = `[${new Date().toISOString()}] To: ${to}\nSubject: ${subject}\n\n${text}\n\n${'-'.repeat(60)}\n`
    fs.mkdirSync(path.dirname(LOG_PATH), { recursive: true })
    fs.appendFileSync(LOG_PATH, entry)
    return
  }

  throw new Error(`Mail driver "${mailer}" is not implemented yet`)
}
