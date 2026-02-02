# Dashboard E-commerce — Dash Albarka

Dashboard React pour gérer les produits d’un site e-commerce : nom, photo (lien), avis clients (faux) et CRUD (ajout, modification, suppression).

## Fonctionnalités

- **Liste des produits** : cartes avec image, nom, note moyenne et extraits d’avis
- **Ajout** : formulaire (nom + lien photo) dans une modale
- **Modification** : même formulaire pré-rempli pour éditer un produit
- **Suppression** : bouton avec confirmation
- **Avis clients** : faux avis associés à chaque produit (affichés sur la carte)

## Démarrage

**Important :** il faut lancer l’app avec le serveur de dev. Ouvrir le fichier `index.html` directement ne fonctionne pas.

```bash
cd /Users/macbook/dashalbarka
npm install
npm run dev
```

Puis ouvre **http://localhost:5173** dans le navigateur.

## Build

```bash
npm run build
npm run preview
```

## Firebase

L’app utilise **Firebase** (Firestore) pour persister les produits, commandes et avis.

- **Config** : `src/firebase.js` (valeurs par défaut pour le projet matrixshop-5600a). Pour surcharger, copiez `.env.example` en `.env` et remplissez les variables `VITE_FIREBASE_*`.
- **Règles Firestore** : déployez `firestore.rules` depuis la console Firebase ou avec `firebase deploy --only firestore:rules` (après `firebase init`).
- **Collections** : `products` (nom, description, photoUrl, price, reference, stock, reviews), `orders` (client, date, items, total, status).

## Stack

- React 18
- Vite 5
- Firebase (Firestore, Analytics)
- CSS (variables, pas de lib externe)
