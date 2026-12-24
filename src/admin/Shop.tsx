import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { toShopDetails, type ShopDetails } from '../content/live'
import { check, compressPhoto, removePhoto, supabase, uploadPhoto } from './db'
import { readShopForm } from './fields'
import { PhotoDrop } from './PhotoDrop'
import type { Notify } from './Admin'
import styles from './admin.module.css'

/** Shown on the website beside the custom order form */
const customOrderFields = [
  { name: 'stitchingTime', label: 'stitching time', example: '7 to 10 days' },
  { name: 'startingPrice', label: 'starting price', example: 'From ₹1,500' },
  { name: 'measurements', label: 'how measurements are taken', example: 'At the shop, or from a sample blouse' },
  { name: 'delivery', label: 'delivery', example: 'Pick up at the shop, or by courier' },
] as const

const message = (e: unknown) => (e instanceof Error ? e.message : String(e))

export function Shop({ notify }: { notify: Notify }) {
  const [saved, setSaved] = useState<ShopDetails>()
  const [storePhoto, setStorePhoto] = useState('') // address of the current photo; '' for none
  const [photo, setPhoto] = useState<Blob>() // a newly chosen photo, not yet uploaded
  const [busy, setBusy] = useState(false)
  // shortcut: preview object URLs are never revoked; about 200 KB per photo chosen, fine for an admin session
  const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : storePhoto || undefined), [photo, storePhoto])

  useEffect(() => {
    supabase!
      .from('settings')
      .select('data')
      .eq('id', 1)
      .single()
      .then((result) => {
        try {
          const details = toShopDetails(check(result)?.data)
          setSaved(details)
          setStorePhoto(details.storePhoto)
        } catch (e) {
          notify(`The shop details could not be loaded: ${message(e)}`, 'error')
        }
      })
  }, [notify])

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formEl = e.currentTarget
    const form = new FormData(formEl)
    setBusy(true)
    let uploaded = ''
    try {
      const details = readShopForm((field) => String(form.get(field) ?? ''), storePhoto)
      if (photo) details.storePhoto = uploaded = await uploadPhoto(photo, 'store')
      check(await supabase!.from('settings').update({ data: details, updated_at: new Date().toISOString() }).eq('id', 1))
      if (saved && saved.storePhoto !== details.storePhoto) await removePhoto(saved.storePhoto)
      setSaved(details)
      setStorePhoto(details.storePhoto)
      setPhoto(undefined)
      // show what was saved, e.g. a pasted Instagram link as the bare handle
      const shown: Record<string, string> = {
        ...details,
        address: details.address.join('\n'),
        hours: details.hours.join('\n'),
        story: details.story.join('\n\n'),
      }
      for (const el of formEl.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[name], textarea[name]'))
        if (el.name in shown) el.value = shown[el.name]
      notify('Saved. The website shows the new details now.')
    } catch (err) {
      if (uploaded) await removePhoto(uploaded)
      notify(message(err), 'error')
    } finally {
      setBusy(false)
    }
  }

  if (!saved) return <p className={styles.muted}>Loading the shop details…</p>

  return (
    <form className={styles.shop} onSubmit={submit}>
      <p className={styles.muted}>Anything left empty is left off the website.</p>
      <label className={styles.field}>
        <span>
          WhatsApp number <em>with country code</em>
        </span>
        <input name="whatsapp" type="tel" inputMode="tel" defaultValue={saved.whatsapp} placeholder="91 98765 43210" />
      </label>
      <label className={styles.field}>
        <span>
          Phone <em>shown as written</em>
        </span>
        <input name="phone" type="tel" defaultValue={saved.phone} placeholder="+91 98765 43210" />
      </label>
      <label className={styles.field}>
        <span>Instagram</span>
        <input name="instagram" defaultValue={saved.instagram} placeholder="seyon.threadline.designs" autoCapitalize="none" />
      </label>
      <label className={styles.field}>
        <span>
          Address <em>one line per row</em>
        </span>
        <textarea name="address" rows={3} defaultValue={saved.address.join('\n')} />
      </label>
      <label className={styles.field}>
        <span>
          Opening hours <em>one line per row</em>
        </span>
        <textarea name="hours" rows={2} defaultValue={saved.hours.join('\n')} placeholder="Mon – Sat · 10:30 am – 8:30 pm" />
      </label>
      <label className={styles.field}>
        <span>
          Google Maps link <em>in Maps: Share → Copy link</em>
        </span>
        <input name="mapsUrl" type="url" inputMode="url" defaultValue={saved.mapsUrl} placeholder="https://maps.app.goo.gl/…" />
      </label>

      {customOrderFields.map(({ name, label, example }) => (
        <label key={name} className={styles.field}>
          <span>Custom orders: {label}</span>
          <input name={name} defaultValue={saved[name]} placeholder={`e.g. ${example}`} maxLength={160} />
        </label>
      ))}

      <label className={styles.field}>
        <span>
          Our Story <em>who runs SEYON, where, and since when</em>
        </span>
        <textarea name="story" rows={5} defaultValue={saved.story.join('\n\n')} />
      </label>

      <div className={styles.field}>
        <span>Store photo</span>
        <PhotoDrop
          className={styles.storePhoto}
          preview={preview}
          label={preview ? 'Change photo' : 'Add a photo of the boutique'}
          onPhoto={async (file) => {
            try {
              setPhoto(await compressPhoto(file))
            } catch (err) {
              notify(message(err), 'error')
            }
          }}
        />
        {preview && (
          <button
            type="button"
            className={`${styles.action} ${styles.danger}`}
            onClick={() => {
              setPhoto(undefined)
              setStorePhoto('')
            }}
          >
            Remove photo
          </button>
        )}
      </div>

      <button className="button" type="submit" disabled={busy}>
        {busy ? 'Saving…' : 'Save shop details'}
      </button>
    </form>
  )
}
