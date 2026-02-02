import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage } from '../firebase'

/**
 * Upload une image d'avis et retourne l'URL publique.
 * Chemin: reviews/{timestamp}_{nomFichier}
 */
export async function uploadReviewImage(file) {
  const timestamp = Date.now()
  const safeName = (file.name || 'image').replace(/[^a-zA-Z0-9.-]/g, '_')
  const path = `reviews/${timestamp}_${safeName}`
  const storageRef = ref(storage, path)
  await uploadBytes(storageRef, file)
  return getDownloadURL(storageRef)
}
