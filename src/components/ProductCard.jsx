import './ProductCard.css'

export default function ProductCard({ product, onEdit, onDelete, onAddReview }) {

  return (
    <article className="product-card">
      <div className="product-card-image-wrap">
        <img
          src={product.photoUrl}
          alt={product.name}
          className="product-card-image"
          onError={(e) => {
            e.target.src = 'https://placehold.co/400x400/27272a/71717a?text=Image'
          }}
        />
        <div className="product-card-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onEdit}>
            Modifier
          </button>
          <button type="button" className="btn btn-danger btn-sm" onClick={onDelete}>
            Supprimer
          </button>
        </div>
      </div>
      <div className="product-card-body">
        {product.price != null && (
          <div className="product-card-meta">
            <span className="product-card-price">
              {Number(product.price).toLocaleString('fr-FR')} FCFA
            </span>
          </div>
        )}
        <h2 className="product-card-name">{product.name}</h2>
        <section className="product-reviews" aria-label="Avis clients">
          <div className="reviews-header">
            <h3 className="reviews-title">Avis clients</h3>
            {onAddReview && (
              <button type="button" className="btn-add-review" onClick={onAddReview}>
                + Ajouter un avis
              </button>
            )}
          </div>
          <ul className="reviews-list reviews-feed">
            {(product.reviews || [])
              .filter((review) => review.imageUrl)
              .slice(0, 2)
              .map((review) => (
                <li key={review.id} className="review-feed-item review-feed-item--image-only">
                  <div className="review-feed-image-wrap">
                    <img
                      src={review.imageUrl}
                      alt="Avis client"
                      className="review-feed-image"
                      onError={(e) => {
                        e.target.src =
                          'https://placehold.co/400x300/27272a/71717a?text=Image'
                        e.target.onerror = null
                      }}
                    />
                  </div>
                </li>
              ))}
          </ul>
        </section>
      </div>
    </article>
  )
}
