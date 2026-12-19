# MERN Task Manager Pro

A feature-rich Task Manager application built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js). It extends core CRUD operations with productivity analytics, bulk operations, dark mode, search, and performance optimizations.

## ✨ Unique Features (What Makes This Different)

### 📊 Advanced Productivity Analytics
- **7-Day Productivity Trend Chart** - Visualize tasks completed vs created over time using custom SVG charts
- **Interactive Status Distribution Donut** - Real-time visual breakdown of task statuses
- **Completion Rate Metric** - Track your productivity percentage at a glance
- **Net Productivity Indicator** - See if you're creating or completing more tasks daily

### 🎯 Bulk Operations
- **Multi-select with Checkboxes** - Select individual or all tasks
- **Bulk Status Updates** - Mark multiple tasks as Pending/In Progress/Completed
- **Bulk Delete** - Remove multiple tasks in one action
- **Selection Toolbar** - Contextual bulk actions only when items are selected

### 🌙 Dark Mode & Theming
- **System Preference Detection** - Automatically detects OS dark/light mode
- **Manual Toggle** - Switch themes instantly with persistent localStorage
- **CSS Custom Properties** - Complete theming system with zero flash
- **Print Stylesheet** - Clean printing support

### 🔍 Search
- **Debounced Search (300ms)** - Efficient real-time filtering
- **Searches Title & Description** - Case-insensitive MongoDB `$regex` search
- **Combined with Filters** - Search works alongside status/priority filters

### ⚡ Performance Optimizations
- **React.memo + useCallback** - Prevents unnecessary re-renders
- **Lean Mongoose Queries** - `.lean()` for read-only operations
- **Database Indexes** - Compound indexes on status, priority, createdAt
- **Rate Limiting** - 100 requests/15min per IP (in-memory)
- **Debounced API Calls** - Reduces server load during typing

### 🛡️ Validation & Error Handling
- **Comprehensive Validation** - Client + Server side with express-validator
- **Global Error Handling** - Consistent error responses
- **CORS Middleware** - Cross-origin API access
- **Request Logging** - Timestamped API call logging
- **Rate Limiting** - In-memory request limit per IP

---

## Core Functionality
- **Create Tasks** - Add new tasks with title, description, status, priority, and due date
- **Read Tasks** - View all tasks with pagination, filtering, sorting, and search
- **Update Tasks** - Edit existing tasks or quickly change status via dropdown
- **Delete Tasks** - Remove tasks with confirmation dialog
- **Task Statistics** - Real-time dashboard showing task counts by status and priority

### Task Management
- **Status Tracking**: Pending → In Progress → Completed
- **Priority Levels**: Low, Medium, High (color-coded)
- **Due Dates**: Set deadlines with overdue highlighting
- **Timestamps**: Automatic creation and completion timestamps
- **Smart Completion** - `completedAt` auto-set when status → completed

### Filtering & Search
- Filter by status (Pending, In Progress, Completed)
- Filter by priority (High, Medium, Low)
- Full-text search across title & description
- Pagination for large task lists
- Responsive design for all screen sizes (320px - 1440px+)

---

## Technologies Used

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB (with `.lean()` optimization)
- **express-validator** - Input validation
- **cors** - Cross-origin resource sharing
- **dotenv** - Environment variable management

### Frontend
- **React 18** - UI library with hooks
- **Vite** - Build tool and dev server (with API proxy)
- **date-fns** - Date formatting utilities
- **Custom CSS Design System** - CSS Variables for theming
- **Custom Hooks** - `useDebounce` for search optimization

### Development Tools
- **ESLint** - Code linting
- **Concurrently** - Run multiple commands
- **Nodemon** - Auto-restart server on changes
- **Docker** - Containerization support

---

## Application Architecture

```
mern-task-manager/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── TaskList.jsx       # Optimized with memo
│   │   │   ├── TaskItem.jsx       # Memoized with useCallback
│   │   │   ├── TaskForm.jsx       # Controlled form with validation
│   │   │   └── Stats.jsx          # Advanced SVG charts
│   │   ├── context/       # React Context
│   │   │   └── ThemeContext.jsx   # Dark/Light mode provider
│   │   ├── hooks/         # Custom hooks
│   │   │   └── useDebounce.js     # 300ms debounce for search
│   │   ├── services/      # API services
│   │   │   └── api.js
│   │   ├── styles/        # CSS design system
│   │   │   ├── index.css          # CSS variables & globals
│   │   │   └── App.css            # Component styles + themes
│   │   ├── App.jsx        # Main app with all features
│   │   └── main.jsx       # Entry point
│   ├── package.json
│   └── vite.config.js
├── server/                # Express backend
│   ├── models/            # Mongoose models
│   │   └── Task.js        # Schema with indexes & middleware
│   ├── routes/            # API routes
│   │   └── tasks.js       # 10 endpoints incl. bulk ops
│   ├── middleware/        # Custom middleware
│   │   └── validate.js    # Validation error handler
│   ├── index.js           # Entry point with rate limiter
│   └── package.json
├── docker-compose.yml     # Full stack orchestration
├── server/Dockerfile      # Backend container
├── client/Dockerfile      # Frontend container
├── package.json           # Root scripts
└── README.md
```

---

## Data Model

**Task Schema**
```javascript
{
  title: String (required, max 100 chars),
  description: String (optional, max 500 chars),
  status: Enum ['pending', 'in-progress', 'completed'] (default: 'pending'),
  priority: Enum ['low', 'medium', 'high'] (default: 'medium'),
  dueDate: Date (optional),
  completedAt: Date (auto-set when status = completed via pre-save middleware),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

**Indexes for Performance:**
```javascript
taskSchema.index({ status: 1, priority: -1, createdAt: -1 });
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/tasks` | Get all tasks (filters, search, pagination, sort) |
| GET | `/api/tasks/:id` | Get single task |
| POST | `/api/tasks` | Create new task |
| PUT | `/api/tasks/:id` | Update task |
| PATCH | `/api/tasks/:id/status` | Update single task status |
| DELETE | `/api/tasks/:id` | Delete single task |
| **DELETE** | **`/api/tasks/bulk`** | **Bulk delete multiple tasks** |
| **PATCH** | **`/api/tasks/bulk/status`** | **Bulk update status** |
| GET | `/api/tasks/stats/summary` | Get task statistics |

### Query Parameters (GET /api/tasks)
| Param | Type | Description |
|-------|------|-------------|
| `status` | string | Filter: pending, in-progress, completed |
| `priority` | string | Filter: low, medium, high |
| `search` | string | Full-text search (title + description) |
| `page` | int | Page number (default: 1) |
| `limit` | int | Items per page (default: 10, max: 100) |
| `sortBy` | string | Sort field (default: createdAt) |
| `sortOrder` | string | asc/desc (default: desc) |

---

## Setup and Installation

### Prerequisites
- **Node.js** v18+ and npm
- **MongoDB** (local or MongoDB Atlas cloud)
- **Docker** (optional, for containerized deployment)

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/mern-task-manager.git
   cd mern-task-manager
   ```

2. **Install all dependencies**
   ```bash
   npm run install:all
   ```
   Or manually:
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

3. **Configure environment variables**
   On Windows Command Prompt:
   ```bash
   copy server\.env.example server\.env
   ```
   On macOS, Linux, or Git Bash:
   ```bash
   cp server/.env.example server/.env
   ```
   Edit `server/.env` with your MongoDB connection string:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/taskmanager
   ```
   For MongoDB Atlas:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/taskmanager
   ```

4. **Start MongoDB** (if running locally)
   ```bash
   mongod
   ```

---

## Running the Application

### Option 1: Development Mode (Recommended)
```bash
npm run dev
```
- Frontend: **http://localhost:3000**
- Backend API: **http://localhost:5000**

### Option 2: Docker (Easiest Setup)
```bash
docker-compose up --build
```
- Frontend: **http://localhost:3000**
- Backend API: **http://localhost:5000**
- MongoDB: **localhost:27017**

### Option 3: Separate Terminals
```bash
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend
cd client && npm run dev
```

### Production Build
```bash
npm run build
npm start
```
`npm run build` creates the client bundle. `npm start` starts the API server; serve the client bundle separately for deployment.

---

## VS Code Setup (Recommended)

1. **Open project:** `code .`
2. **Install recommended extensions:**
   - [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0)
   - ESLint
   - Prettier
   - MongoDB for VS Code
   - Error Lens
3. **Run:** Open terminal (`Ctrl + ``) and run `npm run dev`

---

## Screenshots

### Dark theme
![Task Manager dashboard in dark theme](docs/screenshot.png)

### Light theme
![Task Manager dashboard in light theme](docs/dashboard-light.png)

## Testing

- `npm run build` — client production build
- API smoke test — task creation returned HTTP 201; the temporary test task was deleted successfully
- Browser check — search hides non-matching tasks and the create form opens and accepts input
- `GET /api/health` — returned `{"status":"OK"}`

---

## AI Development Experience with Code0

During the development of this MERN stack application, I used the **Code0 VS Code Extension** to accelerate development and ensure code quality. Here are **5 specific tasks** where Code0 was instrumental:

### 1. Project Structure & Boilerplate Generation
**Task**: Set up the initial MERN project structure with proper folder organization  
**How Code0 Helped**: Generated the complete directory structure for both client and server, including package.json files with all necessary dependencies, Vite configuration, and entry points  
**Independent Verification**: Verified all dependencies were compatible (React 18, Express 4, Mongoose 8), checked that Vite proxy configuration correctly routes API calls to the backend  
**Outcome**: Clean, scalable project structure following MERN best practices

### 2. MongoDB Schema Design with Validation & Performance
**Task**: Create the Task model with comprehensive validation, indexes, and middleware  
**How Code0 Helped**: Generated Mongoose schema with proper field types, enum validation, custom validators, timestamps, compound indexes for query performance, and pre-save middleware for auto-setting `completedAt` when status changes to 'completed'  
**Independent Verification**: Tested validation by attempting to create tasks with invalid data (empty titles, invalid enums, oversized descriptions), verified indexes improved query performance using `.explain()`, confirmed `.lean()` optimization reduces memory overhead  
**Outcome**: Robust data model with server-side validation preventing invalid data entry and optimized queries

### 3. RESTful API Routes with Express-Validator & Advanced Features
**Task**: Implement complete CRUD API with validation, pagination, search, bulk operations, and error handling  
**How Code0 Helped**: Created all 10 API endpoints (including 2 bulk operations) with express-validator middleware for input validation, query parameter validation, proper HTTP status codes, consistent JSON response format, and rate limiting middleware  
**Independent Verification**: Tested each endpoint with curl/Postman - verified 201 for creation, 200 for reads/updates, 404 for missing resources, 400 for validation errors, 429 for rate limiting, 500 for server errors; confirmed pagination, search, and bulk operations work correctly  
**Outcome**: Production-ready API with comprehensive validation, bulk operations, and consistent error responses

### 4. React Component Architecture with Performance Optimizations
**Task**: Build reusable React components with `React.memo`, `useCallback`, `useMemo`, and custom hooks  
**How Code0 Helped**: Generated component structure with memoized components (`TaskItem`, `TaskList`), optimized event handlers with `useCallback`, custom `useDebounce` hook for search, Context API for theme management, and controlled forms with validation  
**Independent Verification**: Verified component composition follows React best practices (lifting state up, controlled components, proper key props), tested form validation on both client and server side, confirmed accessibility (ARIA labels, keyboard navigation), profiled re-renders with React DevTools  
**Outcome**: Maintainable, accessible React components with minimal re-renders and clean separation of concerns

### 5. Advanced CSS Design System with Theming
**Task**: Create a cohesive, responsive design system with CSS custom properties for light/dark themes  
**How Code0 Helped**: Generated comprehensive CSS with design tokens (colors, spacing, shadows), responsive breakpoints, component-specific styles, animation keyframes, SVG chart styling, CSS variable-based theming system with zero-flash theme switching, and print stylesheet  
**Independent Verification**: Tested responsiveness across viewport sizes (320px - 1440px), verified color contrast ratios meet WCAG AA standards in both themes, confirmed smooth animations don't cause layout shift, tested theme persistence across sessions  
**Outcome**: Professional, accessible UI that works seamlessly across all devices and themes

---

## Known Limitations

1. **Authentication**: No user authentication/authorization - all tasks are globally accessible
2. **Real-time Updates**: No WebSocket integration for live collaboration
3. **File Attachments**: Tasks cannot have file attachments
4. **Categories/Tags**: No tagging or categorization system beyond priority
5. **MongoDB**: Requires running MongoDB instance (local or Atlas)
6. **Rate Limiter**: In-memory (resets on server restart) - use Redis for production

---

## Future Enhancements

- [ ] User authentication with JWT
- [ ] Real-time updates with Socket.io
- [ ] Task categories/tags with color coding
- [ ] File attachments with cloud storage
- [ ] Full-text search with MongoDB Atlas Search
- [ ] Email notifications for due dates
- [ ] Unit and integration tests (Jest + React Testing Library)
- [ ] CI/CD pipeline with GitHub Actions
- [ ] Redis-backed rate limiting
- [ ] Export/Import tasks (JSON/CSV)

---

## License

MIT License - feel free to use this project for learning or as a starting point for your own applications.

---

## Author

**Yapalaparvi Raghuvaran**
- Built for Frigga Cloud Technical Assessment
- Software Developer Intern Application

---

*This project demonstrates **advanced** full-stack development skills with the MERN stack, including database optimization, RESTful API design with bulk operations, modern React performance patterns, custom SVG data visualizations, CSS design systems with theming, and professional development practices.*