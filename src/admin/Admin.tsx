import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { ArrowUpRight } from 'lucide-react'
import { supabase } from './db'
import { Pieces } from './Pieces'
import { Shop } from './Shop'
import styles from './admin.module.css'

export type Notify = (message: string, kind?: 'ok' | 'error') => void

export function Admin() {
  // undefined while the saved sign-in is being checked
  const [session, setSession] = useState<Session | null | undefined>(supabase ? undefined : null)
  const [allowed, setAllowed] = useState<boolean>()
  const [tab, setTab] = useState<'pieces' | 'shop'>('pieces')
  const [status, setStatus] = useState<{ message: string; kind: 'ok' | 'error' }>()
  const userId = session?.user.id

  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!supabase || !userId) return
    supabase.rpc('is_admin').then(({ data }) => setAllowed(data === true))
  }, [userId])

  const notify = useCallback<Notify>((message, kind = 'ok') => setStatus({ message, kind }), [])

  // Confirmations fade after a few seconds; errors stay until tapped or until the person edits again
  useEffect(() => {
    if (status?.kind !== 'ok') return
    const timer = setTimeout(() => setStatus(undefined), 5000)
    return () => clearTimeout(timer)
  }, [status])

  return (
    <div className={styles.shell}>
      <header className={styles.bar}>
        <p className={styles.brand}>
          SEYON <span>Admin</span>
        </p>
        <a className={styles.barLink} href="/" target="_blank" rel="noopener noreferrer">
          View site <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
        </a>
        {session && (
          <button type="button" className={styles.barLink} onClick={() => supabase?.auth.signOut()}>
            Sign out
          </button>
        )}
      </header>

      <main className={styles.main} onInput={() => setStatus((s) => (s?.kind === 'error' ? undefined : s))}>
        {!supabase ? (
          <Message title="Not connected yet">
            The admin needs its database. Add the Supabase address and key to the <code>.env</code> file (see{' '}
            <code>README.md</code>), then rebuild the site.
          </Message>
        ) : session === undefined ? (
          <p className={styles.muted}>Loading…</p>
        ) : !session ? (
          <SignIn />
        ) : allowed === false ? (
          <Message title="This account cannot edit the site">
            You are signed in as {session.user.email}, which is not on the list of people allowed to make changes.
          </Message>
        ) : allowed === undefined ? (
          <p className={styles.muted}>Loading…</p>
        ) : (
          <>
            <div className={styles.tabs} role="tablist" aria-label="What to edit">
              {(['pieces', 'shop'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  id={`tab-${t}`}
                  aria-selected={tab === t}
                  aria-controls={`panel-${t}`}
                  className={styles.tab}
                  onClick={() => setTab(t)}
                >
                  {t === 'pieces' ? 'Pieces' : 'Shop details'}
                </button>
              ))}
            </div>
            <section id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`}>
              {tab === 'pieces' ? <Pieces notify={notify} /> : <Shop notify={notify} />}
            </section>
          </>
        )}
      </main>

      <p
        className={`${styles.status} ${status?.kind === 'error' ? styles.statusError : ''}`}
        role="status"
        hidden={!status}
        onClick={() => setStatus(undefined)}
      >
        {status?.message}
      </p>
    </div>
  )
}

function SignIn() {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setBusy(true)
    setError('')
    const { error } = await supabase!.auth.signInWithPassword({
      email: String(form.get('email')).trim(),
      password: String(form.get('password')),
    })
    setBusy(false)
    if (error) setError(error.message === 'Invalid login credentials' ? 'The email or password is not right.' : error.message)
  }

  return (
    <form className={styles.signIn} onSubmit={submit}>
      <h1 className={styles.title}>Sign in</h1>
      <p className={styles.muted}>To change the pieces and shop details on the SEYON website.</p>
      <label className={styles.field}>
        <span>Email</span>
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label className={styles.field}>
        <span>Password</span>
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <button className="button" type="submit" disabled={busy}>
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}

function Message({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={styles.message}>
      <h1 className={styles.title}>{title}</h1>
      <p>{children}</p>
    </div>
  )
}
