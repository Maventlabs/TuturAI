import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getDatabaseWithUrl } from 'firebase-admin/database'
import { getFirestore } from 'firebase-admin/firestore'
import { getFirebaseAdminEnv } from '@/lib/config/env'

function getAdminApp() {
  const existing = getApps()[0]
  if (existing) return existing

  const env = getFirebaseAdminEnv()
  return initializeApp({
    credential: cert({
      projectId: env.projectId,
      clientEmail: env.clientEmail,
      privateKey: env.privateKey,
    }),
  })
}

export function getAdminAuth() {
  return getAuth(getAdminApp())
}

export function getAdminDb() {
  return getFirestore(getAdminApp())
}

export function getChallengeDatabaseUrl(): string | null {
  const fromEnv = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL?.trim()
  if (fromEnv) return fromEnv
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim()
  if (!projectId) return null
  return `https://${projectId}-default-rtdb.asia-southeast1.firebasedatabase.app`
}

export function getAdminDatabase() {
  const url = getChallengeDatabaseUrl()
  if (!url) throw new Error('Realtime Database URL is not configured')
  return getDatabaseWithUrl(url, getAdminApp())
}
