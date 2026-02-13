import { useState, useEffect, useCallback } from 'react'
import Dashboard from './components/Dashboard'
import ProductForm from './components/ProductForm'
import ProductCard from './components/ProductCard'
import ReviewForm from './components/ReviewForm'
import Modal from './components/Modal'
import {
  subscribeProducts,
  subscribeOrders,
  subscribeExpenses,
  addProduct as firestoreAddProduct,
  updateProduct as firestoreUpdateProduct,
  deleteProduct as firestoreDeleteProduct,
  addReviewToProduct,
  updateOrderStatus as firestoreUpdateOrderStatus,
  updateOrder as firestoreUpdateOrder,
  addExpense as firestoreAddExpense,
  updateExpense as firestoreUpdateExpense,
  deleteExpense as firestoreDeleteExpense,
} from './services/firestore'

function App() {
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [expenses, setExpenses] = useState([])
  const [productsError, setProductsError] = useState(null)
  const [ordersError, setOrdersError] = useState(null)
  const [expensesError, setExpensesError] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [reviewModalOpen, setReviewModalOpen] = useState(false)
  const [productForReview, setProductForReview] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = subscribeProducts((list, err) => {
      setProductsError(err ?? null)
      if (list) setProducts(list)
      setLoading(false)
    })
    return () => unsub?.()
  }, [])

  useEffect(() => {
    const unsub = subscribeOrders((list, err) => {
      setOrdersError(err ?? null)
      if (list) setOrders(list)
    })
    return () => unsub?.()
  }, [])

  useEffect(() => {
    const unsub = subscribeExpenses((list, err) => {
      setExpensesError(err ?? null)
      if (list) setExpenses(list)
    })
    return () => unsub?.()
  }, [])

  const addProduct = useCallback(async (product) => {
    try {
      await firestoreAddProduct({ ...product, reviews: [] })
      setModalOpen(false)
    } catch (err) {
      console.error(err)
      alert('Erreur lors de l\'ajout du produit.')
    }
  }, [])

  const updateProduct = useCallback(async (product) => {
    try {
      await firestoreUpdateProduct(product.id, product)
      setEditingProduct(null)
      setModalOpen(false)
    } catch (err) {
      console.error(err)
      alert('Erreur lors de la mise à jour du produit.')
    }
  }, [])

  const deleteProduct = useCallback(async (id) => {
    if (!window.confirm('Supprimer ce produit ?')) return
    try {
      await firestoreDeleteProduct(id)
    } catch (err) {
      console.error(err)
      alert('Erreur lors de la suppression.')
    }
  }, [])

  const addReview = useCallback(async (productId, review) => {
    try {
      await addReviewToProduct(productId, review)
      setProductForReview(null)
      setReviewModalOpen(false)
    } catch (err) {
      console.error(err)
      alert('Erreur lors de l\'ajout de l\'avis.')
    }
  }, [])

  const updateOrderStatus = useCallback(async (orderId, status) => {
    try {
      await firestoreUpdateOrderStatus(orderId, status)
    } catch (err) {
      console.error(err)
      alert('Erreur lors de la mise à jour du statut.')
    }
  }, [])

  const updateOrder = useCallback(async (orderId, data) => {
    try {
      await firestoreUpdateOrder(orderId, data)
    } catch (err) {
      console.error(err)
      alert('Erreur lors de la mise à jour de la commande.')
    }
  }, [])

  const addExpense = useCallback(async (data) => {
    try {
      await firestoreAddExpense(data)
    } catch (err) {
      console.error(err)
      alert('Erreur lors de l\'ajout de la dépense.')
    }
  }, [])

  const updateExpense = useCallback(async (id, data) => {
    try {
      await firestoreUpdateExpense(id, data)
    } catch (err) {
      console.error(err)
      alert('Erreur lors de la mise à jour de la dépense.')
    }
  }, [])

  const deleteExpense = useCallback(async (id) => {
    if (!window.confirm('Supprimer cette dépense ?')) return
    try {
      await firestoreDeleteExpense(id)
    } catch (err) {
      console.error(err)
      alert('Erreur lors de la suppression.')
    }
  }, [])

  const openAddModal = () => {
    setEditingProduct(null)
    setModalOpen(true)
  }

  const openEditModal = (product) => {
    setEditingProduct(product)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingProduct(null)
  }

  const openReviewModal = (product) => {
    setProductForReview(product)
    setReviewModalOpen(true)
  }

  const closeReviewModal = () => {
    setReviewModalOpen(false)
    setProductForReview(null)
  }

  return (
    <Dashboard
      onAddProduct={openAddModal}
      productsCount={products.length}
      products={products}
      orders={orders}
      onAddOrder={async (order) => {
        try {
          // forward to firestore
          const { addOrder: firestoreAddOrder } = await import('./services/firestore')
          await firestoreAddOrder(order)
        } catch (err) {
          console.error(err)
          alert('Erreur lors de l\'ajout de la commande.')
        }
      }}
      expenses={expenses}
      onOrderStatusChange={updateOrderStatus}
      onOrderUpdate={updateOrder}
      onAddExpense={addExpense}
      onUpdateExpense={updateExpense}
      onDeleteExpense={deleteExpense}
      productsError={productsError}
      ordersError={ordersError}
      expensesError={expensesError}
    >
      {loading ? (
        <div className="loading-state">Chargement des produits…</div>
      ) : productsError ? (
        <div className="error-state">
          <p>Impossible de charger les produits. Vérifiez la console et les règles Firestore.</p>
        </div>
      ) : (
        <div className="products-grid">
          {products.length === 0 ? (
            <p className="empty-state">Aucun produit. Cliquez sur « Ajouter un produit » pour commencer.</p>
          ) : (
            products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onEdit={() => openEditModal(product)}
                onDelete={() => deleteProduct(product.id)}
                onAddReview={() => openReviewModal(product)}
              />
            ))
          )}
        </div>
      )}

      <Modal open={modalOpen} onClose={closeModal} title={editingProduct ? 'Modifier le produit' : 'Ajouter un produit'}>
        <ProductForm
          product={editingProduct}
          onSubmit={editingProduct ? updateProduct : addProduct}
          onCancel={closeModal}
        />
      </Modal>

      <Modal open={reviewModalOpen} onClose={closeReviewModal} title="Ajouter un avis">
        <ReviewForm
          productName={productForReview?.name}
          onSubmit={(review) => productForReview && addReview(productForReview.id, review)}
          onCancel={closeReviewModal}
        />
      </Modal>
    </Dashboard>
  )
}

export default App
