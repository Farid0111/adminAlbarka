import { useState, useEffect } from 'react'
import RichTextEditor from './RichTextEditor'
import './ProductForm.css'

export default function ProductForm({ product, onSubmit, onCancel }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [photoUrl, setPhotoUrl] = useState('')
  const [price, setPrice] = useState('')
  const [reference, setReference] = useState('')
  const [stock, setStock] = useState('')

  useEffect(() => {
    if (product) {
      setName(product.name ?? '')
      setDescription(product.description ?? '')
      setPhotoUrl(product.photoUrl ?? '')
      setPrice(product.price != null ? String(product.price) : '')
      setReference(product.reference ?? '')
      setStock(product.stock != null ? String(product.stock) : '')
    } else {
      setName('')
      setDescription('')
      setPhotoUrl('')
      setPrice('')
      setReference('')
      setStock('')
    }
  }, [product])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    const payload = {
      name: name.trim(),
      description: description.trim() || undefined,
      photoUrl: photoUrl.trim() || undefined,
      price: price === '' ? undefined : parseFloat(price.replace(/\s/g, '').replace(',', '.')),
      reference: reference.trim() || undefined,
      stock: stock === '' ? undefined : parseInt(stock, 10),
    }
    if (product) {
      onSubmit({ ...product, ...payload })
    } else {
      onSubmit(payload)
    }
  }

  return (
    <form className="product-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="product-name">Nom du produit *</label>
        <input
          id="product-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex: Sac à main cuir"
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="product-description">Description</label>
        <RichTextEditor
          key={product?.id ?? 'new'}
          id="product-description"
          value={description}
          onChange={setDescription}
          placeholder="Décrivez le produit..."
        />
      </div>
      <div className="form-group">
        <label htmlFor="product-photo">Photo du produit (lien URL)</label>
        <input
          id="product-photo"
          type="url"
          value={photoUrl}
          onChange={(e) => setPhotoUrl(e.target.value)}
          placeholder="https://..."
        />
        {photoUrl && (
          <div className="form-preview">
            <img src={photoUrl} alt="Aperçu" onError={(e) => (e.target.style.display = 'none')} />
          </div>
        )}
      </div>
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="product-price">Prix (FCFA)</label>
          <input
            id="product-price"
            type="text"
            inputMode="numeric"
            value={price}
            onChange={(e) => setPrice(e.target.value.replace(/[^0-9\s,.]/g, ''))}
            placeholder="Ex: 5 000"
          />
        </div>
        <div className="form-group">
          <label htmlFor="product-reference">Référence / SKU</label>
          <input
            id="product-reference"
            type="text"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="Ex: SAC-001"
          />
        </div>
      </div>
      <div className="form-group">
        <label htmlFor="product-stock">Stock</label>
        <input
          id="product-stock"
          type="number"
          min="0"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          placeholder="0"
        />
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Annuler
        </button>
        <button type="submit" className="btn btn-primary">
          {product ? 'Enregistrer' : 'Ajouter'}
        </button>
      </div>
    </form>
  )
}
