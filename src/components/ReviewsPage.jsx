import { useMemo } from 'react'
import './ReviewsPage.css'

export default function ReviewsPage({ products = [] }) {
  // Collecter tous les avis de tous les produits
  const allReviews = useMemo(() => {
    const reviews = []
    products.forEach((product) => {
      if (product.reviews && Array.isArray(product.reviews)) {
        product.reviews.forEach((review) => {
          reviews.push({
            ...review,
            productName: product.name,
            productId: product.id,
          })
        })
      }
    })
    // Trier par date (plus récent en premier)
    reviews.sort((a, b) => {
      const dateA = a.date?.toDate?.() || new Date(a.date || 0)
      const dateB = b.date?.toDate?.() || new Date(b.date || 0)
      return dateB - dateA
    })
    return reviews
  }, [products])

  // Calculer les statistiques (basées sur tous les avis, même sans image)
  const stats = useMemo(() => {
    if (allReviews.length === 0) {
      return {
        total: 0,
        average: 0,
        distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      }
    }

    const total = allReviews.length
    const sum = allReviews.reduce((acc, r) => acc + (r.rating || 0), 0)
    const average = (sum / total).toFixed(1)

    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    allReviews.forEach((r) => {
      const rating = r.rating || 0
      if (rating >= 1 && rating <= 5) {
        distribution[rating]++
      }
    })

    return { total, average, distribution }
  }, [allReviews])

  // Avis avec image uniquement (pour l'affichage)
  const imageReviews = useMemo(
    () => allReviews.filter((r) => r.imageUrl),
    [allReviews]
  )

  // Calculer le pourcentage pour chaque note
  const maxCount = Math.max(...Object.values(stats.distribution))

  return (
    <div className="reviews-page">
      {/* Statistiques globales */}
      <section className="reviews-stats-section">
        <div className="reviews-stats-card">
          <div className="reviews-stats-header">
            <h2 className="reviews-stats-title">Statistiques des avis</h2>
          </div>
          <div className="reviews-stats-grid">
            <div className="reviews-stat-item">
              <div className="reviews-stat-value">{stats.total}</div>
              <div className="reviews-stat-label">Avis total</div>
            </div>
            <div className="reviews-stat-item">
              <div className="reviews-stat-value">{stats.average}</div>
              <div className="reviews-stat-label">Note moyenne</div>
            </div>
          </div>
        </div>

        {/* Graphique de distribution */}
        <div className="reviews-chart-card">
          <h3 className="reviews-chart-title">Distribution des notes</h3>
          <div className="reviews-chart">
            {[5, 4, 3, 2, 1].map((rating) => {
              const count = stats.distribution[rating]
              const percentage = stats.total > 0 ? (count / stats.total) * 100 : 0
              const barWidth = maxCount > 0 ? (count / maxCount) * 100 : 0

              return (
                <div key={rating} className="reviews-chart-row">
                  <div className="reviews-chart-label">
                    <span className="reviews-chart-rating">{rating}</span>
                  </div>
                  <div className="reviews-chart-bar-container">
                    <div
                      className="reviews-chart-bar"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                  <div className="reviews-chart-count">
                    {count} ({percentage.toFixed(0)}%)
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Liste d'avis uniquement sous forme d'image */}
      <section className="reviews-list-section">
        <h2 className="reviews-list-title">Avis clients en images ({imageReviews.length})</h2>
        {imageReviews.length === 0 ? (
          <div className="reviews-empty">
            <p>Aucun avis client pour le moment.</p>
            <p className="reviews-empty-hint">
              Les avis apparaîtront ici une fois ajoutés aux produits.
            </p>
          </div>
        ) : (
          <div className="reviews-feed-list reviews-feed-gallery">
            {imageReviews.map((review) => (
              <article
                key={`${review.productId}-${review.id}`}
                className="review-feed-card review-feed-card--image-only"
              >
                <div className="review-feed-card-image-wrap">
                  <img
                    src={review.imageUrl}
                    alt="Avis client"
                    className="review-feed-card-image"
                    onError={(e) => {
                      e.target.src =
                        'https://placehold.co/400x300/27272a/71717a?text=Image'
                      e.target.onerror = null
                    }}
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
