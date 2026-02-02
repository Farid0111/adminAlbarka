import './StatsSection.css'

export default function StatsSection({ productsCount = 0, orders = [], products = [] }) {
  // Calculer le chiffre d'affaires total
  const totalRevenue = orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0)
  const formattedRevenue = totalRevenue.toLocaleString('fr-FR') + ' FCFA'

  // Calculer le nombre total de commandes
  const ordersCount = orders.length

  // Calculer le nombre total d'avis clients
  const reviewsCount = products.reduce((sum, product) => sum + (product.reviews?.length || 0), 0)

  const stats = [
    { id: 'revenue', label: 'Chiffre d\'affaires', value: formattedRevenue, trend: null, icon: '💰' },
    { id: 'orders', label: 'Commandes', value: String(ordersCount), trend: null, icon: '📦' },
    { id: 'products', label: 'Produits', value: String(productsCount), trend: null, icon: '🛍️' },
    { id: 'reviews', label: 'Avis clients', value: String(reviewsCount), trend: null, icon: '⭐' },
  ]

  const items = stats

  return (
    <section className="stats-section" aria-label="Statistiques">
      <div className="stats-grid">
        {items.map((stat) => (
          <div key={stat.id} className="stat-card">
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-content">
              <span className="stat-value">{stat.value}</span>
              {stat.trend && <span className="stat-trend">{stat.trend}</span>}
              <span className="stat-label">{stat.label}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
