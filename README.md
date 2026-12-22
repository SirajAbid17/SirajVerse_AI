# 🚀 SirajVerse

### Connect. Create. Collaborate. Grow.

**SirajVerse** is a modern professional networking platform designed to connect developers, students, and professionals. Users can build their professional network, discover job opportunities, share posts, exchange messages, save valuable content, and explore AI-powered assistance — all in one place.

<p align="center">
  <a href="https://siraj-verse-ai.vercel.app"><strong>🌐 Live Demo</strong></a> •
  <a href="https://github.com/SirajAbid17/SirajVerse_AI"><strong>📂 GitHub Repository</strong></a>
</p>

---

## 📌 About the Project

SirajVerse aims to bring professional networking, social interaction, and career development together in a single platform.

Whether you are a developer showcasing your projects, a student building connections, or a professional exploring career opportunities, SirajVerse provides an environment to connect, communicate, share knowledge, and grow.

## ✨ Key Features

### 👤 Profile Management
- Create and manage professional profiles.
- Showcase your skills and professional identity.
- Customize profile information.

### 🌐 Professional Networking
- Discover and connect with other users.
- Expand your professional network.
- Explore people and professional profiles.

### 📝 Posts & Community
- Create and share posts.
- Explore community updates.
- Like and comment on posts.
- Save posts for later.
- Share ideas and experiences.

### 💬 Real-Time Messaging
- Private user-to-user messaging.
- Real-time communication with Socket.IO.
- Conversation management.
- Message status and interaction features.

### 💼 Job Opportunities
- Explore available job opportunities.
- Discover career-related opportunities.
- Connect with professionals and expand career prospects.

### 🔎 Search
- Search posts.
- Discover people.
- Explore hashtags.

### 🤖 AI Assistant
- Access an AI-powered assistant interface.
- Get assistance and explore intelligent features.

### 🔖 Saved Content
- Save useful posts.
- Revisit interesting content whenever needed.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | Tailwind CSS, CSS |
| Routing | React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, HTTP-only Cookies |
| Real-Time Communication | Socket.IO |
| API Communication | Axios, REST APIs |
| Version Control | Git, GitHub |
| CI/CD | GitHub Actions |
| Deployment | Vercel |

## 📂 Project Structure

```text
SirajVerse_AI/
│
├── .github/
│   └── workflows/
│       └── CI-CD.yml
│
├── backend/
│   ├── api/
│   ├── config/
│   ├── controler/
│   ├── middleware/
│   ├── models/
│   ├── public/
│   ├── routes/
│   ├── index.js
│   ├── socket.js
│   ├── package.json
│   └── vercel.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json
│
└── README.md
```

## ⚙️ Installation & Setup

### Prerequisites

- Node.js 22+
- npm
- MongoDB
- Git

### 1. Clone Repository

```bash
git clone https://github.com/SirajAbid17/SirajVerse_AI.git

cd SirajVerse_AI
```

### 2. Backend Setup

```bash
cd backend

npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
secretkey=your_jwt_secret
NODE_ENV=development
```

Add any other environment variables required by your backend integrations.

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend

npm install
```

Configure the frontend `.env` file with the API URL variable expected by your application.

### 4. Run Backend

```bash
cd backend

npm start
```

If no start script is configured, use:

```bash
node index.js
```

### 5. Run Frontend

```bash
cd frontend

npm run dev
```

Your Vite terminal will display the local development URL.

---

## 🏗️ Production Build

Build the frontend:

```bash
cd frontend

npm run build
```

Vite generates the production build inside:

```text
frontend/dist/
```

For the combined deployment setup, the frontend build is copied into:

```text
backend/public/
```

This allows the backend deployment to serve the frontend production files.

---

## 🔄 CI/CD Pipeline – GitHub Actions

SirajVerse uses GitHub Actions to automate the build and deployment process.

### Pipeline Workflow

```text
Developer
    |
    v
Push Code to GitHub
    |
    v
GitHub Actions Trigger
    |
    v
Checkout Repository
    |
    v
Setup Node.js 22
    |
    v
Install Dependencies
    |
    v
Build React Frontend
    |
    v
Copy Build to Backend/Public
    |
    v
Verify Build Files
    |
    v
Vercel Build
    |
    v
Production Deployment
    |
    v
Live SirajVerse Application
```

### CI/CD Features

- Automated workflow execution.
- Frontend production build.
- Backend dependency installation.
- Build output verification.
- Vercel deployment integration.
- GitHub Actions workflow monitoring.
- Manual workflow execution support.

### GitHub Secrets

Configure the following secrets:

| Secret | Description |
|---|---|
| `VERCEL_TOKEN` | Vercel deployment authentication |
| `VERCEL_ORG_ID` | Vercel organization/team ID |
| `VERCEL_PROJECT_ID` | Vercel project ID |

Navigate to:

**GitHub → Repository → Settings → Secrets and variables → Actions**

Never expose secret values in source code or public repositories.

### Deployment Platform

**Vercel:** https://vercel.com/

Production application:

https://siraj-verse-ai.vercel.app

---

## 🔐 Security

- Environment variables for sensitive configuration.
- JWT-based authentication.
- HTTP-only cookie-based session handling.
- Protected backend routes.
- Secure database configuration.
- GitHub Actions Secrets for deployment credentials.

## 🎯 Project Goals

- Make professional networking more accessible.
- Help users discover career opportunities.
- Encourage collaboration and knowledge sharing.
- Provide real-time communication.
- Create a community for developers and professionals.
- Integrate AI-powered assistance into networking experiences.

## 🚀 Future Enhancements

- Advanced AI-powered networking recommendations.
- Enhanced job discovery and application management.
- Advanced notification system.
- Improved messaging experience.
- Professional analytics and profile insights.
- More AI-powered productivity features.

## 👨‍💻 Author

**Siraj Abid**

Full-Stack Developer | MERN & MEAN Stack | React Native | Generative AI

- GitHub: [@SirajAbid17](https://github.com/SirajAbid17)
- LinkedIn: [Siraj Abid](https://www.linkedin.com/in/siraj-abid-0b9124340/)
- Portfolio: [Visit Portfolio](https://m-siraj-abid-hs17.vercel.app)

## 📄 License

No license has currently been specified for this repository.

---

<p align="center">
  <strong>Built with ❤️ by Siraj Abid</strong>
  <br/>
  Connect. Create. Collaborate. Grow.
</p>
