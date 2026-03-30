# realtime-demo

Mini projet de démonstration du **Supabase Realtime** avec RedwoodJS.

Un chat minimaliste où les messages s'affichent instantanément sans refresh, grâce aux WebSockets de Supabase.

---

## Stack

- [RedwoodJS](https://redwoodjs.com/) v8.9
- [Supabase](https://supabase.com/) (PostgreSQL + Realtime)
- [Prisma](https://www.prisma.io/) (migrations)

---

## Prérequis

- Node.js 20.x
- Yarn 4.x
- Un compte [Supabase](https://supabase.com/) gratuit

---

## Installation

```bash
git clone <repo>
cd realtime-demo
yarn install
```

---

## Configuration Supabase

### 1. Créer un projet Supabase

Sur [supabase.com](https://supabase.com), créer un nouveau projet et récupérer le **mot de passe de la base de données** à la création.

### 2. Configurer le fichier `.env`

Créer un fichier `.env` à la racine avec les valeurs récupérées depuis le dashboard Supabase :
```bash
SUPABASE_URL=https://[PROJECT_ID].supabase.co
SUPABASE_KEY=eyJ...        # anon public
DATABASE_URL=postgresql://postgres:MOTDEPASSE@db.[PROJECT_ID].supabase.co:5432/postgres
```

## Mise en place de la base de données

### 1. Lancer la migration Prisma

Crée la table `messages` dans Supabase :

```bash
yarn rw prisma migrate dev --name init
```

### 2. Activer le Realtime sur la table

Dans le dashboard Supabase :

**Database → Publications → supabase_realtime**

Ajouter la table `messages` (schéma `public`) à la publication et activer les toggles **Insert**, **Update**, **Delete**.

---

## Lancer le projet

```bash
yarn rw dev
```

Puis ouvrir [http://localhost:8910/chat](http://localhost:8910/chat).

Pour tester le realtime, on peut ouvrir **deux onglets** sur la même URL et envoyer un message depuis l'un — il apparaît instantanément dans l'autre.

---

## Comment fonctionne le Realtime

Dans `web/src/pages/ChatPage/ChatPage.tsx`:

### Abonnement au canal

```tsx
const channel = db
  .channel('messages')         // Crée un canal WebSocket
  .on(
    'postgres_changes',        // On écoute les changements Postgres
    {
      event: 'INSERT',         // Uniquement les nouveaux messages
      schema: 'public',        // Dans le schéma public
      table: 'messages',       // Sur la table messages
    },
    (payload) => {
      // payload.new contient la ligne insérée en DB
      setMessages((prev) => [...prev, payload.new])
    }
  )
  .subscribe()                 // Active l'écoute WebSocket
```

### Envoi d'un message

```tsx
await db.from('messages').insert({ content: input })
```

Le bouton **ne fait qu'un INSERT en base**. C'est le realtime qui se charge d'afficher le message — y compris chez tous les autres utilisateurs connectés.

### Nettoyage

```tsx
return () => {
  db.removeChannel(channel)
}
```

Quand on quitte la page, on ferme proprement la connexion WebSocket.
