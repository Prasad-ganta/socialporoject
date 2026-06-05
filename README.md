# SocialPlanet — Mini Social Post App

A full-stack social feed application inspired by the TaskPlanet social page.

## Tech Stack
- **Frontend**: React.js + Material UI (MUI)
- **Backend**: Node.js + Express
- **Database**: MongoDB (2 collections: `users`, `posts`)

## Features
- ✅ Sign up / Log in with email & password (JWT auth)
- ✅ Create posts with text, image, or both
- ✅ Public feed visible to all users (newest first)
- ✅ Like / unlike posts (toggle, tracks usernames)
- ✅ Comment on posts (saved with username)
- ✅ Delete your own posts
- ✅ Instant UI updates on like/comment (no page reload)
- ✅ Image upload support (up to 5MB)

---

## Project Structure
```
socialapp/
├── backend/
│   ├── models/
│   │   ├── User.js        ← users collection
│   │   └── Post.js        ← posts collection
│   ├── routes/
│   │   ├── auth.js        ← /api/auth/signup, /api/auth/login
│   │   └── posts.js       ← /api/posts CRUD + like + comment
│   ├── middleware/
│   │   └── auth.js        ← JWT middleware
│   ├── uploads/           ← uploaded images stored here
│   ├── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/axios.js
    │   ├── context/AuthContext.js
    │   ├── components/
    │   │   ├── Navbar.js
    │   │   ├── CreatePost.js
    │   │   └── PostCard.js
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Signup.js
    │   │   └── Feed.js
    │   ├── App.js
    │   └── App.css
    └── package.json
```

---

## Setup & Run

### Prerequisites
- Node.js v16+
- MongoDB running locally (`mongod`) or a MongoDB Atlas URI

### 1. Backend
```bash
cd backend
cp .env.example .env
# Edit .env — set MONGO_URI and JWT_SECRET
npm install
npm start
# → Runs on http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
npm start
# → Opens http://localhost:3000
```

---

## Deployment

### GitHub
1. Create a public GitHub repository named `socialapp` (or another name).
2. Push the workspace root to `main` or `master`.
3. Ensure both `frontend/` and `backend/` directories are included in the repo.
4. Add a `.gitignore` that excludes `node_modules`, `.env`, and `uploads/`.

### Hosting
- **Frontend**: deploy the `frontend/` app to **Vercel** or **Netlify**.
  - Set the production build command to `npm run build`.
  - Set the publish directory to `build`.
  - Use the `package.json` proxy for local API requests.
- **Backend**: deploy the `backend/` app to **Render** (or any Node server host).
  - Set the start command to `npm start`.
  - Configure environment variables: `MONGO_URI`, `JWT_SECRET`, and optionally `PORT`.

### Database
- Use **MongoDB Atlas** for production.
  - Create a cluster and database user.
  - Add your backend host/IP to Atlas network access.
  - Copy the generated MongoDB URI to `backend/.env` or Render environment variables.

### Backend env example
Create `backend/.env` with:
```env
MONGO_URI=your-mongodb-atlas-uri
JWT_SECRET=your_jwt_secret
PORT=5000
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login, returns JWT |
| GET | `/api/posts` | ❌ | Get all posts (feed) |
| POST | `/api/posts` | ✅ | Create post (text/image) |
| PUT | `/api/posts/:id/like` | ✅ | Toggle like |
| POST | `/api/posts/:id/comment` | ✅ | Add comment |
| DELETE | `/api/posts/:id` | ✅ | Delete own post |

---

## MongoDB Collections

**users**
```json
{ "username": "prasad", "email": "p@x.com", "password": "<hashed>", "createdAt": "..." }
```

**posts**
```json
{
  "author": "<userId>",
  "username": "prasad",
  "text": "Hello world",
  "imageUrl": "/uploads/abc.jpg",
  "likes": ["alice", "bob"],
  "comments": [{ "username": "alice", "userId": "...", "text": "Nice!", "createdAt": "..." }]
}
```
