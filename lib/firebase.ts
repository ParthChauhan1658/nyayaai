// lib/firebase.ts — Save results to Firestore
import { initializeApp } from 'firebase/app'
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore'

const app = initializeApp({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
})
export const db = getFirestore(app)

export async function saveResult(result: any) {
  // Save summary only — never raw data
  await addDoc(collection(db, 'scans'), {
    domain: result.domain,
    severity: result.overallSeverity,
    findingsCount: result.findings.length,
    timestamp: serverTimestamp(),
    // No personal data ever stored
  })
}