import { useState } from 'react'
import './Sidebar.css'

const menuItems = [
  { id: 'dashboard', label: 'Tableau de bord', icon: '📊' },
  { id: 'products', label: 'Produits', icon: '📦' },
  { id: 'orders', label: 'Commandes', icon: '🛍️' },
  { id: 'reviews', label: 'Avis clients', icon: '⭐' },
  { id: 'accounting', label: 'Comptabilité', icon: '💰' },
  { id: 'settings', label: 'Paramètres', icon: '⚙️' },
]

export default function Sidebar({ currentPage, onNavigate }) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
      <div className="sidebar-brand">
        <span className="sidebar-logo">Dash</span>
        {!collapsed && <span className="sidebar-brand-name">Albarka</span>}
      </div>
      <nav className="sidebar-nav" aria-label="Menu principal">
        <ul className="sidebar-menu">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={`sidebar-item ${currentPage === item.id ? 'sidebar-item--active' : ''}`}
                onClick={() => onNavigate?.(item.id)}
                title={collapsed ? item.label : undefined}
              >
                <span className="sidebar-item-icon" aria-hidden>{item.icon}</span>
                {!collapsed && <span className="sidebar-item-label">{item.label}</span>}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <button
        type="button"
        className="sidebar-toggle"
        onClick={() => setCollapsed((c) => !c)}
        aria-label={collapsed ? 'Agrandir le menu' : 'Réduire le menu'}
        title={collapsed ? 'Agrandir' : 'Réduire'}
      >
        <span className="sidebar-toggle-icon">{collapsed ? '›' : '‹'}</span>
      </button>
    </aside>
  )
}
