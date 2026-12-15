import { CLOUD_MODE } from '../lib/cloudMode.js'
import { useEffect, useState } from 'react'

export default function CloudAccess({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(!CLOUD_MODE)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!CLOUD_MODE) return
    let unsubscribe
    let active = true
    import('../lib/db/firestore/core.js').then(({ watchAuth }) => {
      if (active) unsubscribe = watchAuth(user => { setUser(user); setReady(true) })
    }).catch(() => setError('Anmeldung konnte nicht geladen werden. Bitte erneut öffnen.'))
    return () => { active = false; unsubscribe?.() }
  }, [])

  async function login() {
    setBusy(true)
    setError('')
    try {
      const [{ signInWithPopup }, { auth, googleProvider }] = await Promise.all([
        import('firebase/auth'), import('../firebase.js'),
      ])
      await signInWithPopup(auth, googleProvider)
    } catch {
      setError('Anmeldung fehlgeschlagen. Bitte Pop-ups erlauben und erneut versuchen.')
    } finally { setBusy(false) }
  }

  if (!CLOUD_MODE || (ready && user)) return children
  return <main className="max-w-md mx-auto p-6" style={{ color: 'var(--ink)' }}>
    <h1 className="text-2xl font-bold">Entspannungstrainer</h1>
    <p className="my-4">Melde dich mit deinem VitalOS-Google-Konto an. Praxis und Journal werden deinem Konto zugeordnet und auf deinen Geräten verfügbar. Nach der ersten Anmeldung kannst du auch offline üben.</p>
    {ready && <button onClick={login} disabled={busy} className="rounded-xl px-4 py-3 font-bold" style={{ background: 'var(--accent)', color: 'var(--bg)' }}>{busy ? 'Anmeldung läuft …' : 'Mit Google anmelden'}</button>}
    {!ready && !error && <p role="status">Anmeldung wird geladen …</p>}
    {error && <p role="alert" className="mt-4">{error}</p>}
  </main>
}
