import formidable from 'formidable'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

export function parseMultipart(req) {
  const form = formidable({ multiples: false })
  return new Promise((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) return reject(err)
      resolve({ fields, files })
    })
  })
}

// Single-value accessor - formidable v3 returns every field/file as an array.
export function first(value) {
  return Array.isArray(value) ? value[0] : value
}

// Stored DB value is a bare relative path ("blog/xyz.jpg"), matching
// Laravel's Storage::disk('public')->store() shape exactly - only the
// URL-serving prefix (/uploads/) differs from Laravel's (/storage/), decided
// once uploads moved into this app's own public/ directory.
export async function saveUploadedImage(file, subdir = 'blog') {
  const dir = path.join(process.cwd(), 'public', 'uploads', subdir)
  await fs.promises.mkdir(dir, { recursive: true })

  const ext = path.extname(file.originalFilename || '') || '.jpg'
  const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`
  await fs.promises.copyFile(file.filepath, path.join(dir, name))
  await fs.promises.unlink(file.filepath).catch(() => {})

  return `${subdir}/${name}`
}

export async function deleteUploadedImage(relativePath) {
  if (!relativePath) return
  const filePath = path.join(process.cwd(), 'public', 'uploads', relativePath)
  await fs.promises.unlink(filePath).catch(() => {})
}
