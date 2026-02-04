import { useState, useEffect } from 'react'
import RichTextEditor from './RichTextEditor'
import './ProductForm.css'

function toPlainText(html) {
  if (!html) return ''
  let text = String(html)
  // Préserver grossièrement les retours à la ligne
  text = text.replace(/<br\s*\/?>/gi, '\n')
  text = text.replace(/<\/p>/gi, '\n')
  // Retirer toutes les balises HTML
  text = text.replace(/<[^>]+>/g, '')
  // Décoder quelques entités fréquentes
  text = text.replace(/&nbsp;/gi, ' ')
  text = text.replace(/&amp;/gi, '&')
  text = text.replace(/&lt;/gi, '<')
  text = text.replace(/&gt;/gi, '>')
  return text.trim()
}

export default function ProductForm({ product, onSubmit, onCancel }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [emoji, setEmoji] = useState('')
  const [photoUrl, setPhotoUrl] = useState('')
  const [price, setPrice] = useState('')
  const [reference, setReference] = useState('')
  const [stock, setStock] = useState('')
  const [productDetails, setProductDetails] = useState('')
  const [presentation, setPresentation] = useState('')
  const [ingredients, setIngredients] = useState('')
  const [preparation, setPreparation] = useState('')
  const [benefits, setBenefits] = useState('')
  const [conservation, setConservation] = useState('')
  const [content, setContent] = useState('')

  useEffect(() => {
    if (product) {
      setName(product.name ?? '')
      setDescription(product.description ?? '')
      setShortDescription(product.shortDescription ?? '')
      setEmoji(product.emoji ?? '')
      setPhotoUrl(product.photoUrl ?? '')
      setPrice(product.price != null ? String(product.price) : '')
      setReference(product.reference ?? '')
      setStock(product.stock != null ? String(product.stock) : '')
      setProductDetails(product.productDetails ?? '')
      setPresentation(product.presentation ?? '')
      setIngredients(product.ingredients ?? '')
      setPreparation(product.preparation ?? '')
      setBenefits(product.benefits ?? '')
      setConservation(product.conservation ?? '')
      setContent(product.content ?? '')
    } else {
      setName('')
      setDescription('')
      setShortDescription('')
      setEmoji('')
      setPhotoUrl('')
      setPrice('')
      setReference('')
      setStock('')
      setProductDetails('')
      setPresentation('')
      setIngredients('')
      setPreparation('')
      setBenefits('')
      setConservation('')
      setContent('')
    }
  }, [product])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return

    // Payload adapté à la collection Firestore "products" et à la page produit du site public
    // Tous les champs issus de l'éditeur riche sont convertis en texte brut (sans HTML)
    const priceNum = price === '' ? undefined : parseFloat(String(price).replace(/\s/g, '').replace(',', '.'))
    const stockInt = stock === '' ? undefined : parseInt(String(stock), 10)
    const descriptionText = toPlainText(description)
    const productDetailsText = toPlainText(productDetails)
    const presentationText = toPlainText(presentation)
    const preparationText = toPlainText(preparation)
    const benefitsLines = benefits
      .split(/\r?\n/)
      .map((b) => b.trim())
      .filter(Boolean)

    const shortText = (shortDescription || '').trim() || descriptionText

    const longDescription =
      productDetailsText ||
      presentationText ||
      ingredients.trim() ||
      preparationText ||
      benefitsLines.length ||
      conservation.trim() ||
      content.trim()
        ? {
            ...(productDetailsText && { intro: productDetailsText }),
            ...(presentationText && { description: presentationText }),
            ...(ingredients.trim() && { ingredients: ingredients.trim() }),
            ...(preparationText && { preparation: preparationText }),
            ...(benefitsLines.length && { benefits: benefitsLines }),
            ...(conservation.trim() && { storage: conservation.trim() }),
            ...(content.trim() && { format: content.trim() }),
          }
        : undefined

    const payload = {
      name: name.trim(),
      ...(shortText && { description: shortText }), // description courte (site public)
      ...(shortText && { shortDescription: shortText }), // on garde aussi le champ existant
      ...(descriptionText && { longDescriptionText: descriptionText }), // trace texte brut de la description longue (optionnel)
      ...(photoUrl.trim() && { photoUrl: photoUrl.trim(), image: photoUrl.trim() }),
      ...(emoji.trim() && { emoji: emoji.trim() }),
      ...(priceNum !== undefined && !Number.isNaN(priceNum) && { price: priceNum }),
      ...(reference.trim() && { reference: reference.trim() }),
      ...(stockInt !== undefined && !Number.isNaN(stockInt) && stockInt >= 0 && { stock: stockInt }),
      ...(productDetailsText && { productDetails: productDetailsText }),
      ...(presentationText && { presentation: presentationText }),
      ...(ingredients.trim() && { ingredients: ingredients.trim() }),
      ...(preparationText && { preparation: preparationText }),
      ...(benefitsLines.length && { benefits: benefitsLines }),
      ...(conservation.trim() && { conservation: conservation.trim() }),
      ...(content.trim() && { content: content.trim() }),
      ...(longDescription && { longDescription }),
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
        <label htmlFor="product-short-description">Description courte (site public)</label>
        <input
          id="product-short-description"
          type="text"
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="Ex: Gingembre, citron et miel. Soutient les défenses naturelles et réchauffe en hiver."
        />
      </div>
      <div className="form-group">
        <label htmlFor="product-emoji">Emoji (site public)</label>
        <input
          id="product-emoji"
          type="text"
          maxLength={2}
          value={emoji}
          onChange={(e) => setEmoji(e.target.value)}
          placeholder="Ex: 🟡"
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
      <div className="form-section">
        <h3 className="form-section-title">Contenu page produit (site public)</h3>
        <p className="form-section-desc">Ces champs alimentent les sections affichées sur la fiche produit du site public.</p>
      </div>
      <div className="form-group">
        <label htmlFor="product-details">Détails produit</label>
        <RichTextEditor
          key={`${product?.id ?? 'new'}-details`}
          id="product-details"
          value={productDetails}
          onChange={setProductDetails}
          placeholder="Ce thé associe gingembre, citron et notes de miel..."
        />
      </div>
      <div className="form-group">
        <label htmlFor="product-presentation">Présentation</label>
        <RichTextEditor
          key={`${product?.id ?? 'new'}-presentation`}
          id="product-presentation"
          value={presentation}
          onChange={setPresentation}
          placeholder="Le gingembre est reconnu pour ses propriétés..."
        />
      </div>
      <div className="form-group">
        <label htmlFor="product-ingredients">Ingrédients</label>
        <textarea
          id="product-ingredients"
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
          placeholder="Thé noir, gingembre (racine), écorces de citron..."
          rows={3}
        />
      </div>
      <div className="form-group">
        <label htmlFor="product-preparation">Préparation / Mode d'emploi</label>
        <RichTextEditor
          key={`${product?.id ?? 'new'}-preparation`}
          id="product-preparation"
          value={preparation}
          onChange={setPreparation}
          placeholder="Infuser 1 sachet dans 250 ml d'eau bouillante pendant 4 à 5 minutes..."
        />
      </div>
      <div className="form-group">
        <label htmlFor="product-benefits">Bienfaits</label>
        <textarea
          id="product-benefits"
          value={benefits}
          onChange={(e) => setBenefits(e.target.value)}
          placeholder={'Un avantage par ligne\nSoutien des défenses naturelles\nEffet réchauffant et tonifiant'}
          rows={4}
        />
      </div>
      <div className="form-group">
        <label htmlFor="product-conservation">Conservation</label>
        <textarea
          id="product-conservation"
          value={conservation}
          onChange={(e) => setConservation(e.target.value)}
          placeholder="Conserver au sec, à l'abri de la lumière et de l'humidité..."
          rows={2}
        />
      </div>
      <div className="form-group">
        <label htmlFor="product-content">Contenu</label>
        <input
          id="product-content"
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Ex: Boîte de 15 sachets (2,2 g chacun) — 33 g net"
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
