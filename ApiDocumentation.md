# API Documentation - Restaurant Order Management

## 🚀 Démarrage du serveur

### En développement (avec auto-reload)
```bash
npm run dev
```

### Build pour production
```bash
npm run build
npm start
```

Le serveur démarre sur `http://localhost:3100`

---

## 🔐 Authentification

### Login
```
POST /api/auth/login
```
**Body:**

```json
{
  "email": "jade.arjune@email.com",
  "mot_de_passe": "jade.arjune?pswd"
}
```

**Réponse:** Retourne un `token` JWT à utiliser dans le header `Authorization: Bearer <token>`.

---

## 📚 Endpoints disponibles

### 🍴 Plats (Menu)

#### GET ALL
`GET /api/plats?page=1&limit=10`

#### POST - Créer un plat
`POST /api/plats` (Admin seulement)
```json
{
  "nom": "Pizza Royale",
  "prix": 15.0,
  "categorie_id": 1,
  "disponible": true
}
```

#### GET - Récupérer les 5 plats les plus vendus
`GET /api/plats/top-selling` (Public)

---

### 📦 Commandes

#### 1️⃣ GET ALL - Récupérer les commandes
```
GET /api/commandes?page=1&limit=10
```
**Auth:** Requis (Admin)

---

#### 2️⃣ GET BY ID - Détails d'une commande
```
GET /api/commandes/:id
```
**Auth:** Requis (Admin ou Propriétaire)

---

#### 3️⃣ POST - Créer une commande
```
POST /api/commandes
```
**Auth:** Requis (Client ou Admin)
**Body:**
```json
{
  "utilisateur_id": 1,
  "details": [
    {
      "plat_id": 1,
      "quantite": 2
    },
    {
      "plat_id": 3,
      "quantite": 1
    }
  ]
}
```

---

#### 4️⃣ PUT - Mettre à jour le statut
```
PUT /api/commandes/:id
```
**Auth:** Requis (Admin)
**Body:**
```json
{
  "statut": "en_cours"
}
```
*Note: Les statuts valides sont `en_attente`, `en_cours`, `livree`, `annulee`.*

---

#### 5️⃣ DELETE - Supprimer une commande
```
DELETE /api/commandes/:id
```
**Auth:** Requis (Admin)

---

## ✅ Vérifier la santé du serveur

```bash
curl http://localhost:3100/health
```

---

**Version:** 1.0.1
**Port par défaut:** 3100
