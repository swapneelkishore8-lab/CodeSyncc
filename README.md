# CodeSync - Real-Time Collaborative Coding Platform

A world-class real-time collaborative coding platform built with React and Spring Boot. Perfect for coding interviews, hackathons, and pair programming sessions.

![CodeSync](./frontend/public/favicon.svg)

## ✨ Features

- **Real-Time Collaboration**: See every keystroke in real-time with WebSocket-powered sync
- **Monaco Editor**: VS Code's editor in your browser with syntax highlighting for 50+ languages
- **Live Code Execution**: Run code instantly via Judge0 API (Python, JavaScript, Java, C++, Go, TypeScript)
- **In-Room Chat**: Discuss and collaborate without leaving the editor
- **Instant Rooms**: Create a room, share a link, start coding immediately
- **JWT Authentication**: Secure sessions with token refresh

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Java 17+
- PostgreSQL 15+ (or use Docker)

### Option 1: Local Development

#### Backend Setup

```bash
cd backend

# Create PostgreSQL database
createdb codesync

# Run the application
./mvnw spring-boot:run
```

The backend will start at `http://localhost:8080`

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will start at `http://localhost:5173`

### Production Deployment

| Setup | Guide |
|-------|--------|
| **Vercel (frontend) + Render (API + DB)** | **[DEPLOYMENT_VERCEL_RENDER.md](./DEPLOYMENT_VERCEL_RENDER.md)** ← recommended for cloud |
| **Single server (Docker Compose)** | **[DEPLOYMENT.md](./DEPLOYMENT.md)** |

Quick start:

```bash
cp .env.example .env
# Edit .env — set POSTGRES_PASSWORD, JWT_SECRET, FRONTEND_URL
chmod +x scripts/deploy.sh
./scripts/deploy.sh
```

- **App:** http://localhost  
- **Logs:** `docker compose logs -f`

**Local Dev (H2, no Docker):** see DEPLOYMENT.md “Local development” section

### Option 2: Local Development (no Docker)

## 📁 Project Structure

```
codesync/
├── frontend/                 # React + Vite
│   ├── src/
│   │   ├── components/       # UI components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API services
│   │   └── utils/           # Utilities
│   └── package.json
│
├── backend/                  # Spring Boot
│   └── src/main/
│       ├── java/com/codesync/
│       │   ├── config/       # Configuration classes
│       │   ├── controller/  # REST controllers
│       │   ├── model/       # Entity classes
│       │   ├── repository/  # JPA repositories
│       │   └── service/     # Business logic
│       └── resources/
│           └── application.yml
│
├── docker-compose.yml        # Docker orchestration
└── README.md
```

## 🎨 Design System

### Colors

| Variable | Hex | Usage |
|----------|-----|-------|
| `--bg-deep` | #0A0A0F | Main background |
| `--bg-surface` | #111118 | Card backgrounds |
| `--accent-green` | #00FF94 | Primary accent |
| `--accent-cyan` | #00D4FF | Secondary accent |
| `--accent-violet` | #7C3AED | Tertiary accent |

### Typography

- **Headings**: Syne (Google Fonts)
- **Body**: DM Sans (Google Fonts)
- **Code**: JetBrains Mono (Google Fonts)

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Rooms
- `POST /api/rooms` - Create room
- `GET /api/rooms` - List public rooms
- `GET /api/rooms/:id` - Get room details
- `POST /api/rooms/:id/join` - Join room
- `POST /api/rooms/:id/leave` - Leave room

### Code Execution
- `POST /api/execute` - Run code via Judge0

### WebSocket Topics
- `/topic/room/{roomId}/code` - Code updates
- `/topic/room/{roomId}/chat` - Chat messages
- `/topic/room/{roomId}/presence` - User presence

## 🛠️ Tech Stack

### Frontend
- React 18 + Vite
- React Router v6
- Monaco Editor
- Socket.io Client
- Framer Motion
- React Hot Toast

### Backend
- Spring Boot 3.x
- Spring Security + JWT
- Spring WebSocket
- Spring Data JPA
- PostgreSQL
- Judge0 API

## 📝 License

MIT License - Built with ❤️ by developers, for developers.

