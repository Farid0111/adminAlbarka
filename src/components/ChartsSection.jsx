import { useMemo } from 'react'
import './ChartsSection.css'

export default function ChartsSection({ orders = [], products = [] }) {
  // Statistiques des commandes par statut
  const ordersByStatus = useMemo(() => {
    const statusMap = {
      'en attente': { count: 0, color: '#fbbf24', label: 'En attente' },
      'en préparation': { count: 0, color: '#60a5fa', label: 'En préparation' },
      'expédiée': { count: 0, color: '#a78bfa', label: 'Expédiée' },
      'livrée': { count: 0, color: '#34d399', label: 'Livrée' },
    }

    orders.forEach((order) => {
      const status = order.status?.toLowerCase() || ''
      if (statusMap[status]) {
        statusMap[status].count++
      }
    })

    return Object.entries(statusMap).map(([key, value]) => ({
      status: key,
      ...value,
    }))
  }, [orders])

  const totalOrders = orders.length
  const maxCount = Math.max(...ordersByStatus.map((s) => s.count), 1)

  // Top 5 produits avec le plus d'avis
  const topReviewedProducts = useMemo(() => {
    return products
      .map((p) => ({
        name: p.name,
        reviewsCount: p.reviews?.length || 0,
      }))
      .filter((p) => p.reviewsCount > 0)
      .sort((a, b) => b.reviewsCount - a.reviewsCount)
      .slice(0, 5)
  }, [products])

  const maxReviews = Math.max(...topReviewedProducts.map((p) => p.reviewsCount), 1)

  return (
    <div className="charts-section">
      {/* Graphique des commandes par statut */}
      <div className="chart-card">
        <h3 className="chart-title">Commandes par statut</h3>
        {totalOrders === 0 ? (
          <div className="chart-empty">
            <p>Aucune commande pour le moment</p>
          </div>
        ) : (
          <div className="chart-content">
            {ordersByStatus.map((item) => {
              const percentage = totalOrders > 0 ? (item.count / totalOrders) * 100 : 0
              const barHeight = (item.count / maxCount) * 100

              return (
                <div key={item.status} className="chart-bar-group">
                  <div className="chart-bar-container">
                    <div
                      className="chart-bar"
                      style={{
                        height: `${barHeight}%`,
                        background: item.color,
                      }}
                    >
                      <span className="chart-bar-value">{item.count}</span>
                    </div>
                  </div>
                  <div className="chart-bar-label">
                    <div
                      className="chart-bar-dot"
                      style={{ background: item.color }}
                    />
                    <span className="chart-bar-text">{item.label}</span>
                    <span className="chart-bar-percentage">
                      {percentage.toFixed(0)}%
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Graphique des produits les plus commentés */}
      <div className="chart-card">
        <h3 className="chart-title">Produits les plus commentés</h3>
        {topReviewedProducts.length === 0 ? (
          <div className="chart-empty">
            <p>Aucun avis pour le moment</p>
          </div>
        ) : (
          <div className="horizontal-chart">
            {topReviewedProducts.map((product, index) => {
              const barWidth = (product.reviewsCount / maxReviews) * 100

              return (
                <div key={index} className="horizontal-chart-row">
                  <div className="horizontal-chart-label">{product.name}</div>
                  <div className="horizontal-chart-bar-container">
                    <div
                      className="horizontal-chart-bar"
                      style={{ width: `${barWidth}%` }}
                    >
                      <span className="horizontal-chart-value">
                        {product.reviewsCount}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
