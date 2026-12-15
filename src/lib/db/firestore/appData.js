import { doc } from 'firebase/firestore'
import { db } from '../../../firebase.js'
import { getUid } from './core.js'
import { getDoc, setDoc } from './offline.js'

function dataRef(path) {
  const url = new URL(path, 'https://relax.invalid')
  if (url.pathname === '/journal') {
    const date = url.searchParams.get('date')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw new Error('Ungültiges Datum')
    return doc(db, 'relax', getUid(), 'journal', date)
  }
  if (url.pathname === '/theme') return doc(db, 'relax', getUid(), 'preferences', 'theme')
  throw new Error('Dieser Bereich benötigt den lokalen Coach-Zugang.')
}

export async function cloudGet(path) {
  const snap = await getDoc(dataRef(path))
  return { ok: true, ...(snap.data() || {}) }
}

export async function cloudPost(path, data) {
  await setDoc(dataRef(path), data)
  return { ok: true }
}

export async function loadModuleBackup() {
  const snap = await getDoc(doc(db, 'relax', getUid(), 'training', 'backup'))
  return snap.data()?.backup || null
}

export async function saveModuleBackup(backup) {
  // Device transfer must wait for server confirmation, unlike offline practice.
  const { setDoc: confirmedSetDoc } = await import('firebase/firestore')
  let timer
  try {
    await Promise.race([
      confirmedSetDoc(doc(db, 'relax', getUid(), 'training', 'backup'), { backup }),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Zeitüberschreitung')), 10000) }),
    ])
  } finally { clearTimeout(timer) }
}
