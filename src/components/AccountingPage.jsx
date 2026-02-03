import { useState } from 'react'
import { useMemo } from 'react'
import Modal from './Modal'
import './AccountingPage.css'

const EXPENSE_CATEGORIES = [
  { value: '', label: '— Catégorie —' },
  { value: 'achats', label: 'Achats / Stock' },
  { value: 'transport', label: 'Transport / Livraison' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'salaires', label: 'Salaires' },
  { value: 'loyer', label: 'Loyer / Locaux' },
  { value: 'autres', label: 'Autres' },
]

function formatAmount(value) {
  return Number(value || 0).toLocaleString('fr-FR') + ' FCFA'
}

function ExpenseForm({ expense, onSubmit, onCancel }) {
  const [label, setLabel] = useState(expense?.label ?? '')
  const [amount, setAmount] = useState(expense?.amount ?? '')
  const [date, setDate] = useState(expense?.date ?? new Date().toISOString().slice(0, 10))
  const [category, setCategory] = useState(expense?.category ?? '')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!label.trim() || !amount || Number(amount) <= 0) return
    onSubmit({ label: label.trim(), amount: Number(amount), date, category: category || undefined })
  }

  return (
    <form className="expense-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="expense-label">Libellé *</label>
        <input
          id="expense-label"
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Ex: Achat stock"
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="expense-amount">Montant (FCFA) *</label>
        <input
          id="expense-amount"
          type="number"
          min="1"
          step="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0"
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="expense-date">Date</label>
        <input
          id="expense-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>
      <div className="form-group">
        <label htmlFor="expense-category">Catégorie</label>
        <select
          id="expense-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {EXPENSE_CATEGORIES.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Annuler
        </button>
        <button type="submit" className="btn btn-primary">
          {expense ? 'Enregistrer' : 'Ajouter la dépense'}
        </button>
      </div>
    </form>
  )
}

// Paiement à la livraison : ne compter que les commandes livrées
const DELIVERED_STATUS = 'livrée'

export default function AccountingPage({ orders = [], expenses = [], onAddExpense, onUpdateExpense, onDeleteExpense }) {
  const [expenseModalOpen, setExpenseModalOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState(null)

  const deliveredOrders = useMemo(
    () => orders.filter((o) => (o.status || '').toLowerCase() === DELIVERED_STATUS),
    [orders]
  )

  // Revenus (chiffre d'affaires : uniquement commandes livrées — paiement à la livraison)
  const revenueStats = useMemo(() => {
    const total = deliveredOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0)
    const count = deliveredOrders.length
    const average = count > 0 ? total / count : 0
    return { total, count, average }
  }, [deliveredOrders])

  // Revenus par mois (uniquement commandes livrées)
  const revenueByMonth = useMemo(() => {
    const byMonth = {}
    deliveredOrders.forEach((order) => {
      const rawDate = order.date ?? order.createdAt ?? order.orderDate
      const monthKey = rawDate?.toDate
        ? rawDate.toDate().toISOString().slice(0, 7)
        : typeof rawDate === 'string'
          ? rawDate.slice(0, 7)
          : ''
      if (!monthKey) return
      if (!byMonth[monthKey]) byMonth[monthKey] = 0
      byMonth[monthKey] += Number(order.total) || 0
    })
    return Object.entries(byMonth)
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 12)
      .map(([month, total]) => ({ month, total }))
  }, [deliveredOrders])

  // Total des dépenses
  const expensesTotal = useMemo(
    () => expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0),
    [expenses]
  )

  // Bilan = Revenus - Dépenses
  const balance = revenueStats.total - expensesTotal

  const openAddExpense = () => {
    setEditingExpense(null)
    setExpenseModalOpen(true)
  }

  const openEditExpense = (expense) => {
    setEditingExpense(expense)
    setExpenseModalOpen(true)
  }

  const closeExpenseModal = () => {
    setExpenseModalOpen(false)
    setEditingExpense(null)
  }

  const handleExpenseSubmit = (data) => {
    if (editingExpense) {
      onUpdateExpense?.(editingExpense.id, data)
    } else {
      onAddExpense?.(data)
    }
    closeExpenseModal()
  }

  const handleDeleteExpense = (id) => {
    if (window.confirm('Supprimer cette dépense ?')) onDeleteExpense?.(id)
  }

  const getCategoryLabel = (value) =>
    EXPENSE_CATEGORIES.find((c) => c.value === value)?.label || value || '—'

  const maxRevenueMonth = Math.max(...revenueByMonth.map((m) => m.total), 1)

  return (
    <div className="accounting-page">
      {/* Résumé financier */}
      <section className="accounting-summary">
        <div className="accounting-card accounting-card--revenue">
          <div className="accounting-card-icon">💰</div>
          <div className="accounting-card-content">
            <span className="accounting-card-label">Revenus (CA)</span>
            <span className="accounting-card-value">{formatAmount(revenueStats.total)}</span>
            <span className="accounting-card-detail">
              {revenueStats.count} commande{revenueStats.count !== 1 ? 's' : ''} livrée{revenueStats.count !== 1 ? 's' : ''} · Panier moyen {formatAmount(revenueStats.average)}
            </span>
          </div>
        </div>
        <div className="accounting-card accounting-card--expenses">
          <div className="accounting-card-icon">📤</div>
          <div className="accounting-card-content">
            <span className="accounting-card-label">Dépenses</span>
            <span className="accounting-card-value">{formatAmount(expensesTotal)}</span>
            <span className="accounting-card-detail">{expenses.length} dépense{expenses.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
        <div className={`accounting-card accounting-card--balance ${balance >= 0 ? 'balance-positive' : 'balance-negative'}`}>
          <div className="accounting-card-icon">{balance >= 0 ? '📈' : '📉'}</div>
          <div className="accounting-card-content">
            <span className="accounting-card-label">Bilan</span>
            <span className="accounting-card-value">{formatAmount(balance)}</span>
            <span className="accounting-card-detail">{balance >= 0 ? 'Bénéfice' : 'Déficit'}</span>
          </div>
        </div>
      </section>

      {/* Graphique revenus par mois */}
      {revenueByMonth.length > 0 && (
        <section className="accounting-chart-section">
          <h2 className="accounting-section-title">Revenus par mois</h2>
          <div className="accounting-chart">
            {revenueByMonth.map(({ month, total }) => {
              const barHeight = (total / maxRevenueMonth) * 100
              const [year, m] = month.split('-')
              const monthLabel = new Date(year, Number(m) - 1).toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' })
              return (
                <div key={month} className="accounting-chart-bar-group">
                  <div className="accounting-chart-bar-wrap">
                    <div
                      className="accounting-chart-bar"
                      style={{ height: `${barHeight}%` }}
                    >
                      <span className="accounting-chart-bar-value">{formatAmount(total)}</span>
                    </div>
                  </div>
                  <span className="accounting-chart-label">{monthLabel}</span>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Liste des dépenses */}
      <section className="accounting-expenses-section">
        <div className="accounting-section-header">
          <h2 className="accounting-section-title">Dépenses</h2>
          <button type="button" className="btn btn-primary" onClick={openAddExpense}>
            + Ajouter une dépense
          </button>
        </div>
        {expenses.length === 0 ? (
          <div className="accounting-empty">
            <p>Aucune dépense enregistrée.</p>
            <p className="accounting-empty-hint">Cliquez sur « Ajouter une dépense » pour commencer.</p>
          </div>
        ) : (
          <div className="accounting-expenses-table-wrap">
            <table className="accounting-expenses-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Libellé</th>
                  <th>Catégorie</th>
                  <th className="col-amount">Montant</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense.id}>
                    <td>{expense.date}</td>
                    <td>{expense.label}</td>
                    <td>{getCategoryLabel(expense.category)}</td>
                    <td className="col-amount">{formatAmount(expense.amount)}</td>
                    <td className="col-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openEditExpense(expense)}
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteExpense(expense.id)}
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal
        open={expenseModalOpen}
        onClose={closeExpenseModal}
        title={editingExpense ? 'Modifier la dépense' : 'Nouvelle dépense'}
      >
        <ExpenseForm
          expense={editingExpense}
          onSubmit={handleExpenseSubmit}
          onCancel={closeExpenseModal}
        />
      </Modal>
    </div>
  )
}
