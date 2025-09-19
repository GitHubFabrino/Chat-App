# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

### 🔄 Flux de communication Socket.IO : Client ↔ Serveur

| 🔹 **Étape** | 🖥️ **Serveur (Node.js)** | 🔄 **Action** | 💻 **Client (Navigateur/App)** | 📌 **Exemple** |
|-------------|---------------------------|---------------|-------------------------------|----------------|
| 1️⃣ Connexion | `io.on("connection", socket => {...})` | ⬅️ Écoute la connexion | `const socket = io("http://localhost:3000")` | Le client se connecte au serveur |
| 2️⃣ Émission client → serveur | `socket.on("chat", msg => {...})` | ⬅️ Reçoit un événement | `socket.emit("chat", "Hello!")` | Le client envoie un message |
| 3️⃣ Réponse serveur → client | `socket.emit("reply", "Hi!")` | ➡️ Envoie à un client | `socket.on("reply", msg => {...})` | Le serveur répond au client |
| 4️⃣ Diffusion globale | `io.emit("news", data)` | 🔁 Diffuse à tous | `socket.on("news", data => {...})` | Tous les clients reçoivent l’info |
| 5️⃣ Diffusion sauf expéditeur | `socket.broadcast.emit("joined", user)` | 🔁 Diffuse à tous sauf un | `socket.on("joined", user => {...})` | Les autres clients sont informés |
| 6️⃣ Room (salon) | `socket.join("room1")`<br>`io.to("room1").emit(...)` | 🧩 Groupe ciblé | `socket.emit("join-room", "room1")` | Le client rejoint un salon privé |
| 7️⃣ Déconnexion | `socket.on("disconnect", () => {...})` | ❌ Détecte la sortie | `socket.disconnect()` | Le client quitte le serveur |


## 🔄 Flux de communication Socket.IO : Client ↔ Serveur

```plaintext
┌────────────┐           ┌────────────────────────────┐           ┌────────────┐
│            │           │                            │           │            │
│  CLIENT    │──────────▶│   Serveur écoute connexion │◀──────────│  SERVEUR   │
│            │           │  io.on("connection", ...)  │           │            │
└────────────┘           └────────────────────────────┘           └────────────┘

┌────────────┐           ┌────────────────────────────┐           ┌────────────┐
│            │──────────▶│ Serveur reçoit événement   │◀──────────│            │
│ emit("chat")│           │ socket.on("chat", ...)     │           │            │
└────────────┘           └────────────────────────────┘           └────────────┘

┌────────────┐           ┌────────────────────────────┐           ┌────────────┐
│            │◀──────────│ Serveur répond au client   │──────────▶│            │
│ on("reply")│           │ socket.emit("reply", ...)  │           │            │
└────────────┘           └────────────────────────────┘           └────────────┘

┌────────────┐           ┌────────────────────────────┐           ┌────────────┐
│            │◀──────────│ Diffusion globale          │──────────▶│            │
│ on("news") │           │ io.emit("news", ...)       │           │ on("news") │
└────────────┘           └────────────────────────────┘           └────────────┘

┌────────────┐           ┌────────────────────────────┐           ┌────────────┐
│            │◀──────────│ Diffusion sauf expéditeur  │──────────▶│            │
│ on("joined")│          │ socket.broadcast.emit(...) │           │ on("joined")│
└────────────┘           └────────────────────────────┘           └────────────┘

┌────────────┐           ┌────────────────────────────┐           ┌────────────┐
│ emit("join-room")─────▶│ Serveur ajoute à une room  │──────────▶│ to("room") │
└────────────┘           │ socket.join("room")        │           └────────────┘

┌────────────┐           ┌────────────────────────────┐           ┌────────────┐
│ disconnect()──────────▶│ Serveur détecte déconnexion│◀──────────│ on("disconnect")│
└────────────┘           └────────────────────────────┘           └────────────┘
