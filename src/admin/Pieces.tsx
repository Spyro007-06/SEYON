import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { categories } from '../content/products'
import type { ProductRow } from '../content/live'
import { check, compressPhoto, removePhoto, supabase, uploadPhoto } from './db'
import { newPieceId } from './fields'
import { PhotoDrop } from './PhotoDrop'
import type { Notify } from './Admin'
import styles from './admin.module.css'

/** What the editor opens with: an existing piece and/or a newly chosen photo */
interface Draft {
  row?: ProductRow
  photo?: Blob
}

/** A draft as saved. Each extra photo is the address of a stored one, or a new one still to upload */
type SavedDraft = Draft & { more: (string | Blob)[] }

/** The database allows the same number (see supabase/schema.sql) */
const MAX_MORE = 7

const message = (e: unknown) => (e instanceof Error ? e.message : String(e))

const photosOf = (row?: ProductRow) => (row ? [row.image, ...row.more_images].filter((p) => p !== null) : [])

export function Pieces({ notify }: { notify: Notify }) {
  const [rows, setRows] = useState<ProductRow[]>()
  const [draft, setDraft] = useState<Draft | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(
    () =>
      supabase!
        .from('products')
        .select('*')
        .order('position')
        .then((result) => setRows(check(result) as ProductRow[]))
        .then(undefined, (e) => notify(`The pieces could not be loaded: ${message(e)}`, 'error')),
    [notify],
  )

  useEffect(() => {
    load()
  }, [load])

  /** Runs one change, shows its outcome, and reloads the list so it always matches the site */
  async function run(task: () => Promise<unknown>, done: string) {
    setBusy(true)
    try {
      await task()
      notify(done)
      return true
    } catch (e) {
      notify(message(e), 'error')
      return false
    } finally {
      setBusy(false)
      await load()
    }
  }

  async function open(row?: ProductRow, file?: File) {
    try {
      setDraft({ row, photo: file && (await compressPhoto(file)) })
    } catch (e) {
      notify(message(e), 'error')
    }
  }

  async function save(d: SavedDraft, fields: Pick<ProductRow, 'name' | 'category' | 'price' | 'description'>) {
    const saved = await run(async () => {
      const uploaded: string[] = []
      const kept: (string | null)[] = []
      const stored = async (photo: string | Blob) => {
        if (typeof photo === 'string') return photo
        const address = await uploadPhoto(photo, 'pieces')
        uploaded.push(address)
        return address
      }
      try {
        const image = d.photo ? await stored(d.photo) : (d.row?.image ?? null)
        const more_images: string[] = []
        for (const photo of d.more) more_images.push(await stored(photo))
        kept.push(image, ...more_images)
        // A new photo makes the old description and crop point wrong, so they are cleared with it
        const values = { ...fields, image, more_images, ...(d.photo && { image_alt: null, focus: null }) }
        check(
          d.row
            ? await supabase!.from('products').update(values).eq('id', d.row.id)
            : await supabase!.from('products').insert({
                ...values,
                id: newPieceId(fields.name),
                position: Math.min(0, ...(rows ?? []).map((r) => r.position)) - 1, // new pieces go first
              }),
        )
      } catch (e) {
        await Promise.all(uploaded.map(removePhoto))
        throw e
      }
      // Only once the piece is saved: the photos it no longer uses
      await Promise.all(photosOf(d.row).filter((address) => !kept.includes(address)).map(removePhoto))
    }, d.row ? 'Saved. The website shows the change now.' : 'Added. The piece is on the website now.')
    if (saved) setDraft(null)
  }

  function setHidden(row: ProductRow, hidden: boolean) {
    run(
      async () => check(await supabase!.from('products').update({ hidden }).eq('id', row.id)),
      hidden ? `“${row.name}” is hidden from the website.` : `“${row.name}” is on the website again.`,
    )
  }

  function remove(row: ProductRow) {
    if (!confirm(`Delete “${row.name}” and its photos? This cannot be undone.\n\nTo take it off the website for now, use Hide instead.`))
      return
    run(async () => {
      check(await supabase!.from('products').delete().eq('id', row.id))
      await Promise.all(photosOf(row).map(removePhoto))
    }, `“${row.name}” is deleted.`)
  }

  async function move(index: number, step: -1 | 1) {
    if (!rows) return
    const next = [...rows]
    next.splice(index + step, 0, ...next.splice(index, 1))
    setRows(next.map((r, i) => ({ ...r, position: i }))) // move at once, keeping positions current for the next move; the save follows
    try {
      await Promise.all(
        next.map((r, i) =>
          r.position === i ? null : supabase!.from('products').update({ position: i }).eq('id', r.id).then(check),
        ),
      )
    } catch (e) {
      notify(`The new order could not be saved: ${message(e)}`, 'error')
      load()
    }
  }

  if (!rows) return <p className={styles.muted}>Loading the pieces…</p>
  const hiddenCount = rows.filter((r) => r.hidden).length

  return (
    <>
      <PhotoDrop
        className={styles.add}
        label="Add a piece: drop a photo here, or tap to choose one"
        onPhoto={(file) => open(undefined, file)}
      />
      <p className={styles.muted}>
        {rows.length - hiddenCount} on the website{hiddenCount > 0 && ` · ${hiddenCount} hidden`}. The first piece is
        shown first.
      </p>

      <ol className={styles.pieces} aria-busy={busy}>
        {rows.map((row, i) => (
          <li key={row.id} className={`${styles.piece} ${row.hidden ? styles.pieceHidden : ''}`}>
            <PhotoDrop
              className={styles.thumb}
              preview={row.image ?? undefined}
              label="Replace photo"
              onPhoto={(file) => open(row, file)}
            />
            <div className={styles.pieceText}>
              <p className={styles.pieceName}>{row.name}</p>
              <p className={styles.muted}>
                {row.category}
                {row.price && ` · ${row.price}`}
                {row.more_images.length > 0 && ` · ${row.more_images.length + 1} photos`}
              </p>
              {row.hidden && <p className={styles.badge}>Hidden from the website</p>}
            </div>
            <div className={styles.actions}>
              <button type="button" className={styles.action} onClick={() => open(row)} disabled={busy}>
                Edit
              </button>
              <button type="button" className={styles.action} onClick={() => setHidden(row, !row.hidden)} disabled={busy}>
                {row.hidden ? 'Show' : 'Hide'}
              </button>
              <button
                type="button"
                className={styles.action}
                onClick={() => move(i, -1)}
                disabled={busy || i === 0}
                aria-label={`Move “${row.name}” up`}
              >
                <ArrowUp size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={styles.action}
                onClick={() => move(i, 1)}
                disabled={busy || i === rows.length - 1}
                aria-label={`Move “${row.name}” down`}
              >
                <ArrowDown size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button type="button" className={`${styles.action} ${styles.danger}`} onClick={() => remove(row)} disabled={busy}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ol>

      {draft && (
        <Editor
          key={draft.row?.id ?? 'new'}
          draft={draft}
          busy={busy}
          notify={notify}
          onSave={save}
          onClose={() => setDraft(null)}
        />
      )}
    </>
  )
}

function Editor({
  draft,
  busy,
  notify,
  onSave,
  onClose,
}: {
  draft: Draft
  busy: boolean
  notify: Notify
  onSave: (d: SavedDraft, fields: Pick<ProductRow, 'name' | 'category' | 'price' | 'description'>) => void
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [photo, setPhoto] = useState(draft.photo)
  const [more, setMore] = useState<SavedDraft['more']>(draft.row?.more_images ?? [])
  // shortcut: preview object URLs are never revoked; about 200 KB per photo chosen, fine for an admin session
  const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : (draft.row?.image ?? undefined)), [photo, draft.row])
  const morePreviews = useMemo(() => more.map((p) => (typeof p === 'string' ? p : URL.createObjectURL(p))), [more])
  const options = draft.row && !categories.includes(draft.row.category as never) ? [draft.row.category, ...categories] : categories

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const text = (name: string) => String(form.get(name) ?? '').trim()
    if (!photo && !draft.row?.image) return notify('Add a photo of the piece first.', 'error')
    onSave(
      { ...draft, photo, more },
      { name: text('name'), category: text('category'), price: text('price') || null, description: text('description') || null },
    )
  }

  return (
    <dialog
      ref={dialog}
      className={styles.editor}
      aria-labelledby="editor-title"
      onClose={onClose}
      onCancel={(e) => busy && e.preventDefault()}
    >
      <form onSubmit={submit} className={styles.editorForm}>
        <h2 id="editor-title" className={styles.title}>
          {draft.row ? 'Edit piece' : 'New piece'}
        </h2>
        <PhotoDrop
          className={styles.editorPhoto}
          preview={preview}
          label={preview ? 'Change photo' : 'Add a photo'}
          onPhoto={async (file) => {
            try {
              setPhoto(await compressPhoto(file))
            } catch (err) {
              notify(message(err), 'error')
            }
          }}
        />
        <div className={styles.field}>
          <span>
            More photos <em>optional: the back, a sleeve, the piece being worn</em>
          </span>
          <ul className={styles.morePhotos}>
            {morePreviews.map((src, i) => (
              <li key={src}>
                <img src={src} alt={`Extra photo ${i + 1}`} />
                <button
                  type="button"
                  className={`${styles.action} ${styles.danger}`}
                  onClick={() => setMore(more.filter((_, j) => j !== i))}
                  aria-label={`Remove extra photo ${i + 1}`}
                >
                  Remove
                </button>
              </li>
            ))}
            {more.length < MAX_MORE && (
              <li>
                <PhotoDrop
                  className={styles.morePhoto}
                  label="Add"
                  onPhoto={async (file) => {
                    try {
                      const added = await compressPhoto(file)
                      setMore((m) => [...m, added])
                    } catch (err) {
                      notify(message(err), 'error')
                    }
                  }}
                />
              </li>
            )}
          </ul>
        </div>
        <label className={styles.field}>
          <span>Name</span>
          <input name="name" defaultValue={draft.row?.name} required maxLength={120} autoComplete="off" />
        </label>
        <label className={styles.field}>
          <span>Category</span>
          <select name="category" defaultValue={draft.row?.category ?? categories[0]}>
            {options.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span>
            Price <em>optional, shown exactly as written</em>
          </span>
          <input name="price" defaultValue={draft.row?.price ?? ''} placeholder="₹ 2,500" maxLength={40} />
        </label>
        <label className={styles.field}>
          <span>
            Description <em>optional</em>
          </span>
          <textarea name="description" defaultValue={draft.row?.description ?? ''} rows={3} maxLength={600} />
        </label>
        <div className={styles.editorButtons}>
          <button className="button" type="submit" disabled={busy}>
            {busy ? 'Saving…' : draft.row ? 'Save' : 'Add to website'}
          </button>
          <button type="button" className={styles.action} onClick={() => dialog.current?.close()} disabled={busy}>
            Cancel
          </button>
        </div>
      </form>
    </dialog>
  )
}
