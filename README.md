# 💬 ChatWave — Real-Time Chat Application

<p align="center">
  <strong>Connect. Chat. Communicate. — Instantly.</strong>
</p>

<p align="center">
  A modern real-time messaging application built with the MERN Stack and Socket.IO.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-Framework-black?style=for-the-badge&logo=express&logoColor=white" alt="Express.js" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Socket.IO-Real--Time-010101?style=for-the-badge&logo=socket.io&logoColor=white" alt="Socket.IO" />
</p>

---
live url

https://chatwave.balochyahya753.workers.dev/

## 📖 About ChatWave

**ChatWave** is a full-stack real-time chat application designed to make online communication simple, fast, and seamless.

Built using the **MERN Stack (MongoDB, Express.js, React.js, and Node.js)** with **Socket.IO**, ChatWave enables users to communicate through private conversations and group chats with instant message delivery.

The application focuses on providing a smooth messaging experience with features such as online status, typing indicators, read receipts, image sharing, emoji reactions, and in-app notifications.

ChatWave combines a responsive user interface with a secure backend architecture to deliver a modern messaging experience.

## ✨ Features

### 🔐 Authentication & Security
- User registration and login.
- JWT-based authentication.
- Access token and refresh token handling.
- Secure protected API routes.
- Authentication rate limiting.

### 👤 User Features
- Search registered users.
- View and update user profiles.
- Upload and remove profile pictures.
- Online and offline user status.

### 💬 Real-Time Messaging
- One-to-one private conversations.
- Group conversations.
- Instant message delivery with Socket.IO.
- Real-time typing indicators.
- Message read receipts.
- Unread message counts.
- Paginated message history.
- Send and receive image messages.
- Edit and delete messages.
- Emoji message reactions.

### 👥 Group Chat Management
- Create group conversations.
- Add group members.
- Remove group members.
- Leave group conversations.
- Update group information.

### 🔔 Notifications
- In-app notifications.
- Mark individual notifications as read.
- Mark all notifications as read.
- Delete notifications.

### 🎨 User Interface
- Responsive chat interface.
- Sidebar navigation.
- Conversation list.
- Real-time chat window.
- Message and image previews.
- Modern and user-friendly design.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Tailwind CSS | UI styling |
| Lucide React | Icons |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | Database modeling |
| Socket.IO | Real-time communication |
| JWT | Authentication |
| Cloudinary | Image storage |
| Postman | API testing |

## 🏗️ Application Architecture

ChatWave follows a client-server architecture.

- **Frontend:** React application responsible for the user interface and client-side interactions.
- **Backend:** Express.js and Node.js handle authentication, business logic, and REST APIs.
- **Database:** MongoDB stores users, conversations, messages, and notifications.
- **Real-Time Layer:** Socket.IO handles instant messaging and real-time communication.
- **Media Storage:** Cloudinary manages uploaded images.

## 📁 Project Structure

```text
ChatWave/
│
├── client/                         # React frontend
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── ...
│
├── server/                         # Node.js backend
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── validations/
│       └── ...
│
├── docs/
│   └── postman_collections/
│       └── ChatWave_Postman_Collection.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

Follow these steps to run ChatWave locally.

### 1. Clone the Repository

```bash
git clone https://github.com/yahyadeveloper261/ChatWave.git
```

### 2. Navigate to the Project

```bash
cd ChatWave
```

### 3. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder and configure the required environment variables.

**Start the development server:**

```bash
npm run dev
```

**Start the production server:**

```bash
npm start
```

The backend runs using `src/server.js` as its entry point.

### 4. Setup Frontend

Open a new terminal:

```bash
cd client
npm install
```

Configure the frontend API URL in `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

**Start the development server:**

```bash
npm run dev
```

**Create production build:**

```bash
npm run build
```

**Preview production build:**

```bash
npm run preview
```

**Run ESLint:**

```bash
npm run lint
```

## 🧪 Demo Accounts

You can use these demo accounts to test ChatWave.

| Account | Email | Password |
|---|---|---|
| Demo User 1 | demo1@example.com | demo1@123456 |
| Demo User 2 | demo2@example.com | demo2@123456 |

### How to Test

1. Login with Demo User 1 in your browser.
2. Open an Incognito window and login with Demo User 2.
3. Search for each other.
4. Start a conversation.
5. Test real-time messaging, image sharing, typing indicators, and read receipts.

**Note:** These are public demo accounts. Do not use them for personal data.


### 5. Open the Application

Open the local URL displayed by Vite in your browser.

Make sure MongoDB and the backend server are running before using the application.

## 🔐 Environment Variables

ChatWave requires environment configuration for the backend and frontend.

Configure the following according to your server configuration:

**Backend (`server/.env`)**
- MongoDB connection string.
- JWT access and refresh token secrets.
- Cloudinary credentials.
- Server port.
- Frontend origin / CORS configuration.

**Frontend (`client/.env`)**
- `VITE_API_URL` — Backend API base URL.

Never commit real credentials, secrets, or private environment files to GitHub.

## 📡 API Documentation

ChatWave provides REST APIs for authentication, user management, conversations, messaging, and notifications.

### Postman API Collection

Explore and test the ChatWave REST API endpoints using the Postman collection.

<p align="center">
  <a href="https://balochyahya753-9630748.postman.co/workspace/Default-workspace~496d4bc1-836a-4c81-841c-3311f8375caf/collection/51445128-c0dc6c95-6374-4c6e-8f81-855f31ae1258?action=share&creator=51445128">
    <img src="https://run.pstmn.io/button.svg" alt="Run in Postman" />
  </a>
</p>

- 🌐 [View ChatWave Postman Collection](https://balochyahya753-9630748.postman.co/workspace/Default-workspace~496d4bc1-836a-4c81-841c-3311f8375caf/collection/51445128-c0dc6c95-6374-4c6e-8f81-855f31ae1258?action=share&creator=51445128)
- 📥 [Download Postman Collection JSON](./docs/postman_collections/ChatWave_Postman_Collection.json)

## 🔄 Real-Time Communication

ChatWave uses Socket.IO to provide real-time communication between connected users.

Real-time functionality includes:

- Instant message delivery.
- Online and offline status updates.
- Typing indicators.
- Message read receipts.
- Conversation-based communication.

**Note:** Socket.IO events are handled separately from the REST API Postman collection.

## 🖼️ Screenshots

### Home Page
![ChatWave Home Page](./docs/screenshots/home..png)

### Login Page
![ChatWave Login](./docs/screenshots/login.png)

### One-to-One Chat
![ChatWave User 1 Chat](./docs/screenshots/user1-chat.png)

![ChatWave User 2 Chat](./docs/screenshots/user2-chat.png)

### Live Chat Preview
![ChatWave Live Chat](./docs/screenshots/live-chat.jpeg)

## 🎥 Live Demo Video

Watch ChatWave in action:

[![Watch ChatWave Live Demo](https://img.youtube.com/vi/l_Q-9kJu73o/hqdefault.jpg)](https://youtu.be/l_Q-9kJu73o)

[▶ Watch ChatWave Live Demo on YouTube](https://youtu.be/l_Q-9kJu73o)

## 🚀 Future Improvements

- Browser push notifications.
- Voice and video calling.
- Message search.
- Message forwarding.
- Advanced media sharing.
- Additional performance improvements.

## 🧪 Testing

Postman is used to test the REST APIs, including authentication, users, conversations, messages, and notifications.

Real-time Socket.IO functionality is tested through connected client sessions.

## 👨‍💻 Author

**Muhammad Yahya**

MERN Stack Developer

- 💻 GitHub: [yahyadeveloper261](https://github.com/yahyadeveloper261)

## ⭐ Support

If you find ChatWave interesting, consider giving this repository a ⭐ on GitHub.

Your support and feedback are appreciated!

---

<p align="center">
  <strong>Made with ❤️ by Muhammad Yahya</strong>
</p>

<p align="center">
  <em>ChatWave — Connect. Chat. Communicate.</em>
</p>
