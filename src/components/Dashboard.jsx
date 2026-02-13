import { useState } from 'react'
import Sidebar from './Sidebar'
import StatsSection from './StatsSection'
import OrdersPage from './OrdersPage'
import ReviewsPage from './ReviewsPage'
import ChartsSection from './ChartsSection'
import AccountingPage from './AccountingPage'
import './Dashboard.css'

export default function Dashboard(props) {
  const safeProps = props ?? {}
  const children = safeProps.children
  const onAddProduct = safeProps.onAddProduct
  const productsCount = safeProps.productsCount ?? 0
  const productsList = Array.isArray(safeProps.products) ? safeProps.products : []
  const ordersList = Array.isArray(safeProps.orders) ? safeProps.orders : []
  const expensesList = Array.isArray(safeProps.expenses) ? safeProps.expenses : []
  const onOrderStatusChange = safeProps.onOrderStatusChange
  const onOrderUpdate = safeProps.onOrderUpdate
  const onAddOrder = safeProps.onAddOrder
  const onAddExpense = safeProps.onAddExpense
  const onUpdateExpense = safeProps.onUpdateExpense
  const onDeleteExpense = safeProps.onDeleteExpense
  const ordersError = safeProps.ordersError
  const expensesError = safeProps.expensesError

  const [currentPage, setCurrentPage] = useState('products')

  return (
    <div className="dashboard">
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
      <div className="dashboard-wrapper">
        <header className="dashboard-header">
          <div className="header-content">
            <h1 className="dashboard-title">
              {currentPage === 'products' && 'Produits'}
              {currentPage === 'dashboard' && 'Tableau de bord'}
              {currentPage === 'orders' && 'Commandes'}
              {currentPage === 'reviews' && 'Avis clients'}
              {currentPage === 'accounting' && 'Comptabilité'}
              {currentPage === 'settings' && 'Paramètres'}
              {!['products', 'dashboard', 'orders', 'reviews', 'accounting', 'settings'].includes(currentPage) && 'Dashboard'}
            </h1>
            <p className="dashboard-subtitle">
              Dash Albarka — E-commerce
            </p>
          </div>
          {currentPage === 'products' && (
            <button type="button" className="btn btn-primary" onClick={onAddProduct}>
              + Ajouter un produit
            </button>
          )}
        </header>
        <main className="dashboard-main">
          {currentPage === 'products' && children}
          {currentPage === 'dashboard' && (
            <>
              <StatsSection 
                productsCount={productsCount} 
                orders={ordersList}
                products={productsList}
              />
              <ChartsSection 
                orders={ordersList}
                products={productsList}
              />
            </>
          )}
          {currentPage === 'orders' && (
            <OrdersPage
              orders={ordersList}
              onOrderStatusChange={onOrderStatusChange}
              onOrderUpdate={onOrderUpdate}
              onOrderAdd={onAddOrder}
              error={ordersError}
            />
          )}
          {currentPage === 'reviews' && (
            <ReviewsPage products={productsList} />
          )}
          {currentPage === 'accounting' && (
            <AccountingPage
              orders={ordersList}
              expenses={expensesList}
              onAddExpense={onAddExpense}
              onUpdateExpense={onUpdateExpense}
              onDeleteExpense={onDeleteExpense}
            />
          )}
          {currentPage === 'settings' && (
            <div className="dashboard-placeholder">
              <p>Paramètres du site à venir.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
