import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** null until VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set (see .env.example) */
export const supabase = url && key ? createClient(url, key) : null

const db = () => {
  if (!supabase) throw new Error('The admin is not connected to its database.')
  return supabase
}

const BUCKET = 'photos'
const publicPrefix = `${url}/storage/v1/object/public/${BUCKET}/`

/**
 * Shrinks a phone photo (often 5–10 MB) to a web-sized WebP, about 150–300 KB: longest side 1400 px.
 * Falls back to JPEG where the browser cannot write WebP.
 */
export async function compressPhoto(file: File, longest = 1400): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error('That file is not a photo. Choose a JPG, PNG or WebP image.')
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new Error('This photo format cannot be opened here. Save it as JPG or PNG and try again.')
  }
  const scale = Math.min(1, longest / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const encode = (type: string, quality: number) =>
    new Promise<Blob | null>((done) => canvas.toBlob(done, type, quality))
  const webp = await encode('image/webp', 0.75)
  const blob = webp?.type === 'image/webp' ? webp : await encode('image/jpeg', 0.85)
  if (!blob) throw new Error('The photo could not be prepared. Try another photo.')
  return blob
}

/** Uploads a prepared photo under a new unique name and returns its public address */
export async function uploadPhoto(blob: Blob, folder: 'pieces' | 'store'): Promise<string> {
  const path = `${folder}/${crypto.randomUUID()}.${blob.type === 'image/webp' ? 'webp' : 'jpg'}`
  const { error } = await db()
    .storage.from(BUCKET)
    .upload(path, blob, { contentType: blob.type, cacheControl: '31536000' })
  if (error) throw new Error(`The photo could not be uploaded: ${error.message}`)
  return publicPrefix + path
}

/** Removes a photo this admin uploaded. Photos bundled with the site (/images/…) are left alone. */
export async function removePhoto(address: string | null | undefined): Promise<void> {
  if (!address?.startsWith(publicPrefix)) return
  // A leftover file only costs storage, so a failure here is not worth interrupting the owner for
  await db().storage.from(BUCKET).remove([address.slice(publicPrefix.length)])
}

/** Throws the database's message as a readable error, otherwise returns the data */
export function check<T>({ data, error }: { data: T; error: { message: string } | null }): T {
  if (error) throw new Error(error.message)
  return data
}
