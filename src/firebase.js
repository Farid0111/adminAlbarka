import { initializeApp } from 'firebase/app'
import { getAnalytics } from 'firebase/analytics'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? 'AIzaSyCesJawM_d5I8lF9984c42L1_8DnLas8I4',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? 'matrixshop-5600a.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? 'matrixshop-5600a',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? 'matrixshop-5600a.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '390166565853',
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? '1:390166565853:web:f272f05b332b251a3c5c34',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID ?? 'G-7FXY7JF6SG',
}

const app = initializeApp(firebaseConfig)
let analytics = null
try {
  analytics = getAnalytics(app)
} catch (e) {
  // Analytics non disponible en dev sans domaine autorisé
}

export const db = getFirestore(app)
export const storage = getStorage(app)
export { app, analytics }
