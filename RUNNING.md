# Running the MERN Task Manager Pro

## Quick Start (TL;DR)

```bash
# 1. Navigate to project
cd C:\Users\yapal\Claude Code\frigge\mern-task-manager

# 2. Install dependencies (run once)
npm run install:all

# 3. Configure MongoDB (choose ONE option below)
# Option A: Local MongoDB - start mongod service
# Option B: Docker - run: docker-compose up -d mongodb
# Option C: MongoDB Atlas - update server/.env with connection string

# 4. Run the application
npm run dev

# 5. Open browser
# Frontend: http://localhost:3000
# Backend:  http://localhost:5000
```

---

## Option 1: Local MongoDB (Recommended for Development)

### Prerequisites
- **Node.js 18+** ✓ Already installed (v24.15.0)
- **MongoDB Community Edition** - [Download here](https://www.mongodb.com/try/download/community)
  - Windows: Download MSI installer, run as service

### Steps

1. **Start MongoDB**
   ```bash
   # If installed as Windows service:
   net start MongoDB
   
   # Or run directly:
   mongod --dbpath C:\data\db
   ```

2. **Configure Environment**
   ```bash
   cd server
   copy .env.example .env
   # Edit .env if needed (defaults to mongodb://localhost:27017/taskmanager)
   ```

3. **Install Dependencies**
   ```bash
   # From project root
   npm run install:all
   ```

4. **Run Development Servers**
   ```bash
   npm run dev
   ```
   This starts both concurrently:
   - **Frontend:** http://localhost:3000 (Vite + React)
   - **Backend:**  http://localhost:5000 (Express + MongoDB)

5. **Verify**
   - http://localhost:5000/api/health → `{"status":"OK"}`
   - http://localhost:3000 → Task Manager UI

---

## Option 2: Docker (Easiest - No Local MongoDB Needed)

### Prerequisites
- **Docker Desktop** installed and running
  - Download: [docker.com/products/docker-desktop](https://docker.com/products/docker-desktop)
  - Start Docker Desktop app and wait for whale icon in system tray

### Steps

```bash
# Start all services (MongoDB + Backend + Frontend)
docker-compose up --build

# Or run in background
docker-compose up --build -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

**Access:**
- Frontend: http://localhost:3000
- Backend:  http://localhost:5000
- MongoDB:  localhost:27017

---

## Option 3: MongoDB Atlas (Free Cloud Database)

### Steps

1. **Create free account** at [cloud.mongodb.com](https://cloud.mongodb.com)
2. **Create M0 Free Cluster** (shared, 512MB)
3. **Database Access** → Add user with **Read/Write** permissions
4. **Network Access** → Add IP `0.0.0.0/0` (Allow from anywhere)
5. **Connect** → Drivers → Copy connection string
   ```
   mongodb+srv://username:password@cluster.mongodb.net/taskmanager
   ```
6. **Update config:**
   ```env
   # server/.env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/taskmanager
   ```
7. **Run:**
   ```bash
   npm run dev
   ```

---

## VS Code Setup (Recommended)

1. **Open project:**
   ```bash
   code .
   # Or: File → Open Folder → mern-task-manager
   ```

2. **Open terminal:** `Ctrl + \` (backtick)

3. **Install recommended extensions** (prompted automatically):
   - ESLint
   - Prettier
   - MongoDB for VS Code
   - Error Lens

4. **Run:** Type `npm run dev` in terminal

5. **Debug (optional):** Press `F5` for backend debugging

---

## New Features to Test

### 🌙 Dark Mode
- Click the **🌙/☀️** button in header
- Persists across browser sessions
- Respects system preference on first visit

### 🔍 Search
- Type in search box (top of task list)
- 300ms debounce - searches title + description
- Works with status/priority filters

### ☑️ Bulk Operations
- Click checkboxes on task items (or "Select All" header)
- Bulk toolbar appears with actions:
  - Mark as Pending/In Progress/Completed
  - Delete Selected
- Click "Clear" to deselect all

### 📈 Analytics Dashboard
- **Productivity Trend** (7-day area chart)
- **Status Distribution** (interactive donut chart)
- **Completion Rate** metric
- Updates in real-time as you modify tasks

---

## Quick Commands Reference

| Command | Description |
|---------|-------------|
| `npm run dev` | Start both frontend & backend (concurrently) |
| `npm run server` | Start only backend (port 5000) |
| `npm run client` | Start only frontend (port 3000) |
| `npm run install:all` | Install deps for both client & server |
| `npm run build` | Build frontend for production |
| `npm start` | Run production server |
| `docker-compose up --build` | Start all services with Docker |
| `docker-compose down` | Stop Docker services |
| `docker-compose logs -f` | View Docker logs |

---

## Troubleshooting

### "ECONNREFUSED ::1:27017" or MongoDB Connection Failed
- MongoDB not running → Start MongoDB service or Docker
- Check `server/.env` has correct `MONGODB_URI`
- For Atlas: Verify IP whitelist (0.0.0.0/0) and credentials

### "Port 3000/5000 already in use"
```bash
# Find and kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or change ports:
# server/.env → PORT=5001
# client/vite.config.js → server.port = 3001
```

### Frontend loads but API calls fail
- Ensure backend is running on port 5000
- Check browser console (F12) for CORS errors
- Verify `client/vite.config.js` proxy: `target: 'http://localhost:5000'`

### Rate Limited (429 Error)
- Default: 100 requests per 15 minutes per IP
- Wait or restart backend to reset in-memory store
- For production: Use Redis-backed rate limiter

### Docker: "failed to connect to docker API"
- Start Docker Desktop application
- Wait for "Docker Desktop is running" status
- Check WSL2 backend is enabled in Docker settings

---

## Project Structure

```
mern-task-manager/
├── client/                 # React 18 + Vite
│   ├── src/
│   │   ├── components/    # TaskList, TaskItem, TaskForm, Stats
│   │   ├── context/       # ThemeContext (dark/light)
│   │   ├── hooks/         # useDebounce
│   │   ├── services/      # API client
│   │   └── styles/        # CSS design system
│   └── vite.config.js     # Proxy to :5000
├── server/                # Express + Mongoose
│   ├── models/Task.js     # Schema with indexes
│   ├── routes/tasks.js    # 10 REST endpoints
│   ├── middleware/        # Validation + Rate limiting
│   └── index.js           # Entry point
├── docker-compose.yml     # Full stack
├── package.json           # Root scripts
└── README.md              # Full documentation
```

---

## Verification Checklist

Before submitting, verify:

- [ ] `npm run dev` starts without errors
- [ ] http://localhost:3000 loads Task Manager
- [ ] http://localhost:5000/api/health returns OK
- [ ] Can create, edit, delete tasks
- [ ] Status dropdown works on each task
- [ ] Filters (status/priority) work
- [ ] Search filters tasks in real-time
- [ ] Checkboxes enable bulk toolbar
- [ ] Bulk actions (status/delete) work
- [ ] Dark mode toggle switches theme
- [ ] Theme persists after refresh
- [ ] Statistics update in real-time
- [ ] Productivity chart renders
- [ ] Donut chart renders
- [ ] Responsive on mobile (resize browser)
- [ ] Pagination works for >10 tasks

---

## Support

If issues persist:
1. Check terminal output for error messages
2. Verify MongoDB is running and accessible
3. Ensure all `npm install` completed successfully
4. Try Docker option if local MongoDB problematic
5. Check `RUNNING.md` for more troubleshooting tips