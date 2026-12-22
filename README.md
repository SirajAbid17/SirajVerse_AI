# 🚀 SirajVerse

### Connect. Create. Collaborate. Grow.

<p align="center">
  A Modern Professional Networking Platform
</p>

<p align="center">
  <a href="https://siraj-verse-ai-bp3a.vercel.app/">
    🌐 Live Demo
  </a>
  |
  <a href="https://github.com/SirajAbid17/SirajVerse_AI">
    📂 GitHub Repository
  </a>
</p>

---

## 📖 About SirajVerse

**SirajVerse** is a modern, full-stack professional networking platform designed to connect developers, students, and professionals in one digital community.

It enables users to build professional connections, discover job opportunities, share posts, exchange messages in real time, explore people, and save valuable content.

SirajVerse combines social networking, career exploration, communication, and AI-powered assistance to create an interactive environment where people can connect, collaborate, share knowledge, and grow professionally.

## 🌐 Live Demo

**Visit SirajVerse:** https://siraj-verse-ai-bp3a.vercel.app/

Explore the platform, create connections, share your thoughts, discover opportunities, and communicate with the community.

---

## ✨ Features

### 👤 User Profiles
- Create and manage professional profiles.
- Display personal and professional information.
- Showcase skills and professional identity.

### 🌍 Professional Networking
- Discover other users.
- Build professional connections.
- Expand your network.
- Connect with developers and professionals.

### 📝 Posts & Social Feed
- Create and publish posts.
- Share thoughts, ideas, and updates.
- Like and comment on posts.
- Save interesting posts.
- Explore community content.
- View latest and popular posts.

### 💬 Real-Time Messaging
- Private user-to-user messaging.
- Real-time communication using Socket.IO.
- Conversation management.
- Message interaction and read status.

### 💼 Job Opportunities
- Explore job opportunities.
- Discover career-related content.
- Connect with professionals.
- Support professional growth.

### 🔎 Search System
- Search posts.
- Search people.
- Search hashtags.
- Discover relevant content.

### 🔖 Saved Posts
- Save useful posts.
- Access saved content.
- Revisit interesting discussions.

### 🤖 AI Assistant
- AI assistant interface.
- Intelligent assistance experience.
- AI-powered interaction within the platform.

---

## 🛠️ Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- Tailwind CSS
- CSS
- React Router
- Axios
- Socket.IO Client

### Backend
- Node.js
- Express.js
- JavaScript
- REST APIs
- Socket.IO
- JWT Authentication
- HTTP-only Cookies

### Database
- MongoDB
- Mongoose

### DevOps & Deployment
- Git
- GitHub
- GitHub Actions
- CI/CD Automation
- Vercel
- npm
- Node.js 22

---

## 🏗️ Project Architecture

SirajVerse follows a frontend-backend architecture.

```text
                 SirajVerse
                      |
          -------------------------
          |                       |
       Frontend                 Backend
          |                       |
       React.js                Node.js
       Vite                    Express.js
          |                       |
       UI Components           REST APIs
       Pages                   Controllers
       Routing                 Middleware
       Socket Client           Routes
          |                       |
          -----------     -----------
                    |     |
                 MongoDB
                    |
                 Mongoose

             Socket.IO
          Real-Time Messaging

             GitHub Actions
                    |
                  Vercel
                    |
              Live Application
```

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
│   ├── .env
│   ├── .gitignore
│   ├── index.js
│   ├── socket.js
│   ├── package.json
│   ├── package-lock.json
│   └── vercel.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── .env
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── vercel.json
│
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js 22 or later
- npm
- MongoDB
- Git

### 1. Clone Repository

```bash
git clone https://github.com/SirajAbid17/SirajVerse_AI.git
```

Navigate into the project:

```bash
cd SirajVerse_AI
```

### 2. Backend Installation

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

### 3. Backend Environment Variables

Create a `.env` file inside the backend directory.

Example:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
secretkey=your_jwt_secret
NODE_ENV=development
```

Add any additional environment variables required by your backend integrations.

### 4. Frontend Installation

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

### 5. Frontend Environment Variables

Configure the frontend `.env` file with the backend API URL.

Use the exact variable name expected by your frontend source code.

Example:

```env
VITE_API_URL=http://localhost:5000
```

### 6. Start Backend

From the backend directory:

```bash
npm start
```

If the package does not have a start script:

```bash
node index.js
```

### 7. Start Frontend

From the frontend directory:

```bash
npm run dev
```

Vite will provide a local development URL in the terminal.

---

## 🔄 Production Build

Build the frontend for production:

```bash
cd frontend
npm ci
npm run build
```

Vite generates optimized production files inside:

```text
frontend/dist/
```

For the combined deployment configuration, the generated frontend build is copied into:

```text
backend/public/
```

The backend can then serve the frontend production files according to its Express and Vercel configuration.

---

## 🚀 CI/CD – Continuous Integration & Continuous Deployment

SirajVerse uses **GitHub Actions** to automate the build and deployment workflow.

The CI/CD pipeline helps validate code, build the frontend, prepare production files, and deploy the application to Vercel.

### CI/CD Workflow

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
Build Frontend (Vite)
    |
    v
Copy Build to Backend/Public
    |
    v
Verify Build Output
    |
    v
Vercel Production Build
    |
    v
Deploy to Vercel
    |
    v
Live SirajVerse Application
```

### CI/CD Pipeline Features

- Automated GitHub Actions workflow.
- Push-based workflow execution.
- Pull request validation.
- Manual workflow execution.
- Node.js environment setup.
- Automated dependency installation.
- Frontend production build.
- Production build preparation.
- Vercel deployment integration.

### GitHub Actions Workflow

Workflow directory:

```text
.github/workflows/
```

The workflow is configured to execute on the `main` branch and supports manual execution.

### Required GitHub Secrets

Configure these secrets in your repository:

| Secret | Description |
|---|---|
| `VERCEL_TOKEN` | Vercel authentication token |
| `VERCEL_ORG_ID` | Vercel organization ID |
| `VERCEL_PROJECT_ID` | Vercel project ID |

Navigate to:

**GitHub → Repository → Settings → Secrets and variables → Actions**

Add each secret with its corresponding value from your Vercel account.

Never expose secret values in your public repository.

### Deployment Platform

**Hosting:** Vercel

**Production URL:**

https://siraj-verse-ai-bp3a.vercel.app/

**Repository:**

https://github.com/SirajAbid17/SirajVerse_AI

Ensure that your GitHub Actions workflow and Vercel Root Directory configuration match your actual deployment setup.

---

## 🔐 Security

Security is an important part of SirajVerse.

- JWT-based authentication.
- HTTP-only cookie-based authentication.
- Environment-based configuration.
- Protected backend routes.
- Database connection security.
- Deployment secrets managed through GitHub Actions.
- Sensitive environment variables excluded from Git.

Never commit `.env` files or expose private API keys.

---

## 🎯 Project Objectives

- Build a professional networking community.
- Connect developers, students, and professionals.
- Make professional communication easier.
- Provide a platform for sharing ideas and knowledge.
- Help users discover job opportunities.
- Encourage collaboration and innovation.
- Integrate AI-powered assistance into professional networking.

## 🔮 Future Improvements

- Advanced AI-powered recommendations.
- Enhanced job discovery and recruitment.
- Advanced notification management.
- Improved messaging capabilities.
- Professional analytics dashboard.
- AI-powered career assistance.
- More intelligent networking features.

---

## 👨‍💻 Author

**Siraj Abid**

Full-Stack Developer | MERN & MEAN Stack | React Native | Generative AI & Agentic AI

**GitHub:** https://github.com/SirajAbid17

**LinkedIn:** https://www.linkedin.com/in/siraj-abid-0b9124340/

**Portfolio:** https://m-siraj-abid-hs17.vercel.app/

---

## 📄 License

No license has currently been added to this repository. All rights are reserved by default unless a license is specified.

---

<p align="center">
  <strong>🚀 SirajVerse</strong>
  <br/>
  Connect. Create. Collaborate. Grow.
  <br/><br/>
  Built with ❤️ by Siraj Abid
</p>
