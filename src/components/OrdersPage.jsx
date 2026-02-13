import { useState } from 'react'
import './OrdersPage.css'
import Modal from './Modal'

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

export default function OrdersPage({ orders = [], onOrderStatusChange, onOrderUpdate, onOrderAdd, error }) {
  const [filter, setFilter] = useState('all')
  const [editingNote, setEditingNote] = useState({}) // { [orderId]: string }
  const [addOpen, setAddOpen] = useState(false)
  const [newOrder, setNewOrder] = useState({ client: '', phone: '', date: '', time: '', deliveryLocation: '', items: 1, total: '', status: 'en attente', note: '' })

  const filtered = filter === 'all'
    ? orders
    : orders.filter((o) => o.status === filter)

  // Tri : convertir date+heure en Date JS et trier décroissant (plus récentes d'abord)
  const parseOrderDateTime = (order) => {
    const rawDate = order.date ?? order.createdAt ?? order.orderDate
    const rawTime = order.time ?? order.heure ?? order.orderTime
    let d = null
    if (rawDate?.toDate != null) d = rawDate.toDate()
    else if (typeof rawDate === 'string' && rawDate.length >= 4) {
      // date may be YYYY-MM-DD or full ISO
      try { d = new Date(rawDate) } catch (e) { d = null }
    }
    if (!d && rawTime?.toDate != null) d = rawTime.toDate()
    // if we have a date and a separate time string, combine them
    if (d && typeof rawTime === 'string' && /^\d{1,2}:\d{2}/.test(rawTime)) {
      try {
        const [hh, mm] = rawTime.split(':').map((v) => parseInt(v, 10))
        if (!Number.isNaN(hh) && !Number.isNaN(mm)) {
          d.setHours(hh, mm, 0, 0)
        }
      } catch (e) {}
    }
    return d
  }

  const sorted = [...filtered].sort((a, b) => {
    const da = parseOrderDateTime(a)
    const db = parseOrderDateTime(b)
    if (da && db) return db - da
    if (da && !db) return -1
    if (!da && db) return 1
    return 0
  })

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

  const openAdd = () => setAddOpen(true)
  const closeAdd = () => {
    setAddOpen(false)
    setNewOrder({ client: '', phone: '', date: '', time: '', deliveryLocation: '', items: 1, total: '', status: 'en attente', note: '' })
  }

  const handleAddChange = (key, value) => setNewOrder((s) => ({ ...s, [key]: value }))

  const submitAdd = async (e) => {
    e.preventDefault()
    const payload = {
      client: newOrder.client || '—',
      phone: newOrder.phone || '—',
      date: newOrder.date || new Date().toISOString().slice(0, 10),
      time: newOrder.time || undefined,
      deliveryLocation: newOrder.deliveryLocation || undefined,
      items: Number(newOrder.items) || 0,
      total: newOrder.total ? Number(newOrder.total) : 0,
      status: newOrder.status || 'en attente',
      note: newOrder.note || undefined,
    }
    try {
      if (onOrderAdd) await onOrderAdd(payload)
      else {
        const { addOrder } = await import('../services/firestore')
        await addOrder(payload)
      }
      closeAdd()
    } catch (err) {
      console.error(err)
      alert('Erreur lors de l\'ajout de la commande.')
    }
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
        <div className="orders-toolbar-right">
          <button type="button" className="btn" onClick={openAdd}>+ Ajouter commande</button>
        </div>
        <table className="orders-table">
          <thead>
            <tr>
              <th>Client</th>
              <th>Téléphone</th>
              <th>Date</th>
              <th>Heure</th>
              <th>Lieu de livraison</th>
              <th>Articles</th>
              <th>Total</th>
              <th>Note (téléphone)</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((order) => {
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
              // heure de commande: peut provenir de plusieurs champs
              const rawTime = order.time ?? order.heure ?? order.orderTime ?? order.createdAt
              const timeStr =
                rawTime == null
                  ? '—'
                  : rawTime?.toDate != null
                    ? rawTime.toDate().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
                    : typeof rawTime === 'string' && /^\d{1,2}:\d{2}/.test(rawTime)
                      ? rawTime
                      : (typeof rawTime === 'string' && rawTime.length >= 16
                          ? new Date(rawTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
                          : '—')

              const delivery =
                order.deliveryLocation || order.deliveryAddress || order.address || order.lieu || order.location || order.shippingAddress || '—'
              return (
              <tr key={order.id}>
                <td>{clientName}</td>
                <td>{phone}</td>
                <td>{dateStr}</td>
                <td>{timeStr}</td>
                <td>{delivery}</td>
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
      <Modal open={addOpen} onClose={closeAdd} title="Ajouter une commande">
        <form className="order-add-form" onSubmit={submitAdd}>
          <label>
            Client
            <input value={newOrder.client} onChange={(e) => handleAddChange('client', e.target.value)} required />
          </label>
          <label>
            Téléphone
            <input value={newOrder.phone} onChange={(e) => handleAddChange('phone', e.target.value)} />
          </label>
          <label>
            Date
            <input type="date" value={newOrder.date} onChange={(e) => handleAddChange('date', e.target.value)} />
          </label>
          <label>
            Heure
            <input type="time" value={newOrder.time} onChange={(e) => handleAddChange('time', e.target.value)} />
          </label>
          <label>
            Lieu de livraison
            <input value={newOrder.deliveryLocation} onChange={(e) => handleAddChange('deliveryLocation', e.target.value)} />
          </label>
          <label>
            Articles (nombre)
            <input type="number" min="0" value={newOrder.items} onChange={(e) => handleAddChange('items', e.target.value)} />
          </label>
          <label>
            Total (FCFA)
            <input type="number" step="0.01" value={newOrder.total} onChange={(e) => handleAddChange('total', e.target.value)} />
          </label>
          <label>
            Statut
            <select value={newOrder.status} onChange={(e) => handleAddChange('status', e.target.value)}>
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{statusLabels[s] || s}</option>)}
            </select>
          </label>
          <label>
            Note
            <textarea value={newOrder.note} onChange={(e) => handleAddChange('note', e.target.value)} />
          </label>
          <div className="modal-actions">
            <button type="button" className="btn" onClick={closeAdd}>Annuler</button>
            <button type="submit" className="btn btn-primary">Ajouter</button>
          </div>
        </form>
      </Modal>
      {sorted.length === 0 && (
        <p className="orders-empty">
          {orders.length === 0 ? 'Aucune commande. Les commandes seront enregistrées dans Firestore.' : 'Aucune commande pour ce filtre.'}
        </p>
      )}
    </section>
  )
}
