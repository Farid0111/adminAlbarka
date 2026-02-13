import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase'

const PRODUCTS = 'products'
const ORDERS = 'orders'

// ——— Produits ———
export function productsRef() {
  return collection(db, PRODUCTS)
}

export function productRef(id) {
  return doc(db, PRODUCTS, id)
}

export async function getProducts() {
  const snap = await getDocs(productsRef())
  const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  list.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
  return list
}

export function subscribeProducts(callback) {
  return onSnapshot(productsRef(), (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    list.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
    callback(list)
  }, (err) => callback(null, err))
}

export async function addProduct(data) {
  const clean = Object.fromEntries(
    Object.entries(data).filter(([, v]) => v !== undefined)
  )
  const payload = {
    ...clean,
    reviews: clean.reviews ?? [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }
  const ref = await addDoc(productsRef(), payload)
  return { id: ref.id, ...clean, reviews: payload.reviews }
}

export async function updateProduct(id, data) {
  const ref = productRef(id)
  const { createdAt, updatedAt, ...rest } = data
  const clean = Object.fromEntries(
    Object.entries(rest).filter(([, v]) => v !== undefined)
  )
  await updateDoc(ref, { ...clean, updatedAt: serverTimestamp() })
  return { id, ...data }
}

export async function deleteProduct(id) {
  await deleteDoc(productRef(id))
}

export async function addReviewToProduct(productId, review) {
  const ref = productRef(productId)
  const snap = await getDoc(ref)
  if (!snap.exists()) throw new Error('Produit introuvable')
  const product = snap.data()
  const reviews = [...(product.reviews ?? []), { ...review, id: review.id ?? crypto.randomUUID() }]
  await updateDoc(ref, { reviews, updatedAt: serverTimestamp() })
  return reviews
}

// ——— Commandes ———
export function ordersRef() {
  return collection(db, ORDERS)
}

export function orderRef(id) {
  return doc(db, ORDERS, id)
}

export async function getOrders() {
  const snap = await getDocs(ordersRef())
  const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  list.sort((a, b) => (b.date || '').localeCompare(a.date || ''))
  return list
}

export function subscribeOrders(callback) {
  return onSnapshot(ordersRef(), (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    list.sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    callback(list)
  }, (err) => callback(null, err))
}

export async function updateOrderStatus(orderId, status) {
  const ref = orderRef(orderId)
  await updateDoc(ref, { status, updatedAt: serverTimestamp() })
}

export async function updateOrder(orderId, data) {
  const ref = orderRef(orderId)
  const payload = { ...data, updatedAt: serverTimestamp() }
  await updateDoc(ref, payload)
}

export async function addOrder(data) {
  const clean = Object.fromEntries(
    Object.entries(data).filter(([, v]) => v !== undefined)
  )
  const payload = {
    ...clean,
    items: clean.items !== undefined ? Number(clean.items) : (clean.items || 0),
    total: clean.total !== undefined ? Number(clean.total) : (clean.total || 0),
    date: clean.date || new Date().toISOString().slice(0, 10),
    status: clean.status || 'en attente',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }
  const ref = await addDoc(ordersRef(), payload)
  return { id: ref.id, ...payload }
}

// ——— Dépenses (Comptabilité) ———
const EXPENSES = 'expenses'

export function expensesRef() {
  return collection(db, EXPENSES)
}

export function expenseRef(id) {
  return doc(db, EXPENSES, id)
}

export function subscribeExpenses(callback) {
  return onSnapshot(expensesRef(), (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    list.sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    callback(list)
  }, (err) => callback(null, err))
}

export async function addExpense(data) {
  const clean = Object.fromEntries(
    Object.entries(data).filter(([, v]) => v !== undefined)
  )
  const payload = {
    ...clean,
    amount: Number(clean.amount) || 0,
    date: clean.date || new Date().toISOString().slice(0, 10),
    createdAt: serverTimestamp(),
  }
  const ref = await addDoc(expensesRef(), payload)
  return { id: ref.id, ...payload }
}

export async function updateExpense(id, data) {
  const ref = expenseRef(id)
  const { createdAt, ...rest } = data
  const clean = Object.fromEntries(
    Object.entries(rest).filter(([, v]) => v !== undefined)
  )
  if (clean.amount !== undefined) clean.amount = Number(clean.amount)
  await updateDoc(ref, clean)
  return { id, ...data }
}

export async function deleteExpense(id) {
  await deleteDoc(expenseRef(id))
}
