import { useState } from 'react'
import './OrdersPage.css'

const STATUS_OPTIONS = ['en attente', 'en préparation', 'expédiée', 'livrée']

const statusLabels = {
  'en attente': 'En attente',
  'en préparation': 'En préparation',
  'expédiée': 'Expédiée',
  'livrée': 'Livrée',
}

const statusClass = {
  'en attente': 'status-pending',
  'en préparation': 'status-preparing',
  'expédiée': 'status-shipped',
  'livrée': 'status-delivered',
}

export default function OrdersPage({ orders = [], onOrderStatusChange, onOrderUpdate, error }) {
  const [filter, setFilter] = useState('all')
  const [editingNote, setEditingNote] = useState({}) // { [orderId]: string }

  const filtered = filter === 'all'
    ? orders
    : orders.filter((o) => o.status === filter)

  const handleStatusChange = (orderId, newStatus) => {
    if (onOrderStatusChange) onOrderStatusChange(orderId, newStatus)
  }

  const getNoteDisplay = (order) =>
    editingNote[order.id] !== undefined ? editingNote[order.id] : (order.note ?? '')

  const handleNoteChange = (orderId, value) => {
    setEditingNote((prev) => ({ ...prev, [orderId]: value }))
  }

  const handleNoteBlur = (orderId, value) => {
    const trimmed = value != null && String(value).trim() ? String(value).trim() : null
    if (onOrderUpdate) {
      onOrderUpdate(orderId, { note: trimmed })
    }
    setEditingNote((prev) => {
      const next = { ...prev }
      delete next[orderId]
      return next
    })
  }

  if (error) {
    return (
      <div className="orders-page">
        <div className="error-state">
          <p>Impossible de charger les commandes. Vérifiez les règles Firestore.</p>
        </div>
      </div>
    )
  }

  return (
    <section className="orders-page">
      <div className="orders-toolbar">
        <div className="orders-filters">
          <span className="filter-label">Statut :</span>
          {['all', 'en attente', 'en préparation', 'expédiée', 'livrée'].map((status) => (
            <button
              key={status}
              type="button"
              className={`filter-btn ${filter === status ? 'filter-btn--active' : ''}`}
              onClick={() => setFilter(status)}
            >
              {status === 'all' ? 'Toutes' : statusLabels[status] || status}
            </button>
          ))}
        </div>
      </div>
      <div className="orders-table-wrap">
        <table className="orders-table">
          <thead>
            <tr>
              <th>N° commande</th>
              <th>Client</th>
              <th>Téléphone</th>
              <th>Date</th>
              <th>Articles</th>
              <th>Total</th>
              <th>Note (téléphone)</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => {
              const clientName =
                order.name ||
                (typeof order.client === 'string' && order.client) ||
                order.clientName ||
                (typeof order.customer === 'string' && order.customer) ||
                order.customerName ||
                order.client?.name ||
                order.client?.nom ||
                order.customer?.name ||
                order.customer?.nom ||
                order.nom ||
                '—'
              const phone =
                order.phone ||
                order.telephone ||
                order.tel ||
                order.phoneNumber ||
                order.client?.phone ||
                order.client?.telephone ||
                order.client?.tel ||
                order.customer?.phone ||
                order.customer?.telephone ||
                order.customer?.tel ||
                '—'
              const rawDate = order.date ?? order.createdAt ?? order.orderDate
              const dateStr =
                rawDate?.toDate != null
                  ? rawDate.toDate().toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
                  : rawDate != null && rawDate !== ''
                    ? (typeof rawDate === 'string' && rawDate.length >= 10
                        ? new Date(rawDate).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
                        : String(rawDate))
                    : '—'
              return (
              <tr key={order.id}>
                <td className="col-id">{order.id}</td>
                <td>{clientName}</td>
                <td>{phone}</td>
                <td>{dateStr}</td>
                <td>
                  {Array.isArray(order.items)
                    ? order.items.length
                      ? `${order.items.length} article(s)`
                      : '—'
                    : typeof order.items === 'number'
                      ? `${order.items} article(s)`
                      : '—'}
                </td>
                <td className="col-total">
                  {typeof order.total === 'number'
                    ? order.total.toFixed(0) + ' FCFA'
                    : order.total ?? '—'}
                </td>
                <td className="col-note">
                  <textarea
                    className="order-note-input"
                    value={getNoteDisplay(order)}
                    onChange={(e) => handleNoteChange(order.id, e.target.value)}
                    onBlur={(e) => handleNoteBlur(order.id, e.target.value)}
                    placeholder="Note d'appel..."
                    rows={2}
                    title="Note client (appel téléphone)"
                    aria-label={`Note pour la commande ${order.id}`}
                  />
                </td>
                <td>
                  <select
                    className={`order-status-select ${statusClass[order.status] || ''}`}
                    value={order.status ?? ''}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    aria-label={`Changer le statut de la commande ${order.id}`}
                    disabled={!onOrderStatusChange}
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {statusLabels[status] || status}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {filtered.length === 0 && (
        <p className="orders-empty">
          {orders.length === 0 ? 'Aucune commande. Les commandes seront enregistrées dans Firestore.' : 'Aucune commande pour ce filtre.'}
        </p>
      )}
    </section>
  )
}
