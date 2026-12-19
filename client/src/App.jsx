import { useState, useEffect, useCallback, useMemo } from 'react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { useDebounce } from './hooks/useDebounce';
import TaskList from './components/TaskList';
import TaskForm from './components/TaskForm';
import Stats from './components/Stats';
import { fetchTasks, fetchStats, bulkDeleteTasks, bulkUpdateStatus } from './services/api';
import './styles/App.css';

// Inner component to access theme context
function AppInner() {
  const { theme, toggleTheme } = useTheme();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, byStatus: {}, byPriority: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ status: '', priority: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, totalItems: 0 });
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [bulkAction, setBulkAction] = useState(null);

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetchTasks(filters.status, filters.priority, pagination.page, debouncedSearch);
      setTasks(response.data);
      setPagination({
        page: response.pagination.currentPage,
        totalPages: response.pagination.totalPages,
        totalItems: response.pagination.totalItems
      });
      setError(null);
    } catch (err) {
      setError('Failed to load tasks. Please try again.');
      console.error('Error loading tasks:', err);
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.page, debouncedSearch]);

  const loadStats = useCallback(async () => {
    try {
      const response = await fetchStats();
      setStats(response.data);
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  }, []);

  useEffect(() => {
    loadTasks();
    loadStats();
  }, [loadTasks, loadStats]);

  // Clear selection when filters change
  useEffect(() => {
    setSelectedIds(new Set());
  }, [filters, pagination.page, debouncedSearch]);

  const handleCreateTask = async (taskData) => {
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      });
      const data = await response.json();
      if (data.success) {
        setShowForm(false);
        loadTasks();
        loadStats();
      } else {
        throw new Error(data.message || 'Failed to create task');
      }
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const handleUpdateTask = async (id, taskData) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      });
      const data = await response.json();
      if (data.success) {
        setShowForm(false);
        setEditingTask(null);
        loadTasks();
        loadStats();
      } else {
        throw new Error(data.message || 'Failed to update task');
      }
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      const response = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
      const data = await response.json();
      if (data.success) {
        loadTasks();
        loadStats();
      } else {
        throw new Error(data.message || 'Failed to delete task');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      const response = await fetch(`/api/tasks/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (data.success) {
        loadTasks();
        loadStats();
      } else {
        throw new Error(data.message || 'Failed to update status');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingTask(null);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, page }));
  };

  // Selection handlers
  const handleSelect = useCallback((id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedIds.size === tasks.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(tasks.map(t => t._id)));
    }
  }, [selectedIds, tasks]);

  const handleBulkAction = async () => {
    if (selectedIds.size === 0 || !bulkAction) return;

    const ids = Array.from(selectedIds);
    let success = false;

    try {
      if (bulkAction === 'delete') {
        if (!window.confirm(`Delete ${ids.length} selected tasks?`)) return;
        const response = await bulkDeleteTasks(ids);
        success = response.success;
      } else if (bulkAction.startsWith('status-')) {
        const status = bulkAction.replace('status-', '');
        const response = await bulkUpdateStatus(ids, status);
        success = response.success;
      }

      if (success) {
        setSelectedIds(new Set());
        setBulkAction(null);
        loadTasks();
        loadStats();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const hasSelection = selectedIds.size > 0;

  return (
    <div className={`app ${theme}`}>
      <header className="app-header">
        <div className="header-content">
          <div>
            <h1>Task Manager</h1>
            <p className="subtitle">Advanced MERN Stack Application</p>
          </div>
          <button
            className="btn btn-ghost theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </header>

      {error && (
        <div className="error-toast" onClick={() => setError(null)}>
          {error}
        </div>
      )}

      <main className="app-main">
        <div className="stats-section">
          <Stats stats={stats} tasks={tasks} />
        </div>

        <div className="tasks-section">
          <div className="section-header">
            <h2>Tasks</h2>
            <button className="btn btn-primary" onClick={() => { setEditingTask(null); setShowForm(true); }}>
              + Add Task
            </button>
          </div>

          {/* Search and Filters */}
          <div className="search-filters">
            <div className="search-box">
              <input
                type="text"
                placeholder="🔍 Search tasks by title or description..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="search-input"
              />
            </div>
            <div className="filters">
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange({ ...filters, status: e.target.value })}
                className="filter-select"
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              <select
                value={filters.priority}
                onChange={(e) => handleFilterChange({ ...filters, priority: e.target.value })}
                className="filter-select"
              >
                <option value="">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          {/* Bulk Actions Toolbar */}
          {hasSelection && (
            <div className="bulk-toolbar">
              <span className="bulk-count">{selectedIds.size} selected</span>
              <div className="bulk-actions">
                <select
                  value={bulkAction || ''}
                  onChange={(e) => setBulkAction(e.target.value)}
                  className="bulk-select"
                >
                  <option value="">Bulk Actions...</option>
                  <option value="status-pending">Mark as Pending</option>
                  <option value="status-in-progress">Mark as In Progress</option>
                  <option value="status-completed">Mark as Completed</option>
                  <option value="delete" className="danger">Delete Selected</option>
                </select>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={handleBulkAction}
                  disabled={!bulkAction}
                >
                  Apply
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setSelectedIds(new Set())}
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="loading">Loading tasks...</div>
          ) : (
            <>
              <div className="task-list-header">
                <label className="select-all-label">
                  <input
                    type="checkbox"
                    checked={selectedIds.size === tasks.length && tasks.length > 0}
                    onChange={handleSelectAll}
                    className="select-all-checkbox"
                  />
                  <span>Select All</span>
                </label>
              </div>
              <TaskList
                tasks={tasks}
                onEdit={handleEdit}
                onDelete={handleDeleteTask}
                onStatusChange={handleStatusChange}
                selectedIds={selectedIds}
                onSelect={handleSelect}
              />
              {pagination.totalPages > 1 && (
                <div className="pagination">
                  <button
                    className="btn btn-secondary"
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                  >
                    Previous
                  </button>
                  <span className="page-info">
                    Page {pagination.page} of {pagination.totalPages} ({pagination.totalItems} tasks)
                  </span>
                  <button
                    className="btn btn-secondary"
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.totalPages}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {showForm && (
        <TaskForm
          task={editingTask}
          onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
          onClose={handleCloseForm}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppInner />
    </ThemeProvider>
  );
}

export default App;