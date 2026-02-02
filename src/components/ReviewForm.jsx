import { useState, useRef } from 'react'
import { uploadReviewImage } from '../services/storage'
import './ReviewForm.css'

export default function ReviewForm({ productName, onSubmit, onCancel }) {
  const [imageUrl, setImageUrl] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)

  // L'avis est uniquement une image (URL ou fichier)
  const canSubmit = !!(imageUrl || imageFile)

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file && file.type.startsWith('image/')) {
      setImageFile(file)
      setImageUrl('')
    }
    e.target.value = ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!canSubmit) return

    let finalImageUrl = imageUrl
    if (imageFile) {
      setUploading(true)
      try {
        finalImageUrl = await uploadReviewImage(imageFile)
      } catch (err) {
        console.error(err)
        alert('Erreur lors du téléversement de l\'image.')
        setUploading(false)
        return
      }
      setUploading(false)
    }

    const date = new Date().toISOString().slice(0, 10)

    // Avis image-only : pas de nom, pas de note, pas de texte
    onSubmit({
      id: crypto.randomUUID(),
      date,
      imageUrl: finalImageUrl,
    })
  }

  const clearImage = () => {
    setImageFile(null)
    setImageUrl('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      {productName && (
        <p className="review-form-product">
          Avis (image uniquement) pour : <strong>{productName}</strong>
        </p>
      )}
      <div className="form-group review-form-image-group">
        <label>Image de l'avis *</label>
        <p className="review-form-image-hint">
          L’avis sera affiché uniquement sous forme d’image (capture d’écran, photo, etc.).
          Ajoutez un lien d’image ou téléversez un fichier.
        </p>
        <div className="review-form-image-inputs">
          <input
            type="url"
            className="review-form-image-url"
            value={imageUrl}
            onChange={(e) => {
              setImageUrl(e.target.value)
              if (e.target.value) setImageFile(null)
            }}
            placeholder="https://..."
            disabled={!!imageFile}
          />
          <span className="review-form-image-or">ou</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="review-form-file-input review-form-file-input--hidden"
            aria-label="Choisir une image"
          />
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={!!imageUrl}
          >
            Choisir un fichier
          </button>
        </div>
        {(imageUrl || imageFile) && (
          <div className="review-form-image-preview">
            {imageFile ? (
              <img src={URL.createObjectURL(imageFile)} alt="Aperçu" />
            ) : imageUrl ? (
              <img src={imageUrl} alt="Aperçu" onError={(e) => e.target.style.display = 'none'} />
            ) : null}
            <button type="button" className="review-form-image-remove" onClick={clearImage}>
              Retirer l’image
            </button>
          </div>
        )}
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Annuler
        </button>
        <button type="submit" className="btn btn-primary" disabled={!canSubmit || uploading}>
          {uploading ? 'Téléversement…' : 'Ajouter l’avis'}
        </button>
      </div>
    </form>
  )
}
