const API_BASE = '/api';

export const fetchTasks = async (status = '', priority = '', page = 1, search = '') => {
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  if (priority) params.append('priority', priority);
  if (search) params.append('search', search);
  params.append('page', page);
  params.append('limit', 10);

  const response = await fetch(`${API_BASE}/tasks?${params}`);
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to fetch tasks');
  }

  return data;
};

export const fetchTask = async (id) => {
  const response = await fetch(`${API_BASE}/tasks/${id}`);
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to fetch task');
  }

  return data;
};

export const fetchStats = async () => {
  const response = await fetch(`${API_BASE}/tasks/stats/summary`);
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to fetch stats');
  }

  return data;
};

export const createTask = async (taskData) => {
  const response = await fetch(`${API_BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(taskData)
  });
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to create task');
  }

  return data;
};

export const updateTask = async (id, taskData) => {
  const response = await fetch(`${API_BASE}/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(taskData)
  });
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to update task');
  }

  return data;
};

export const updateTaskStatus = async (id, status) => {
  const response = await fetch(`${API_BASE}/tasks/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to update status');
  }

  return data;
};

export const deleteTask = async (id) => {
  const response = await fetch(`${API_BASE}/tasks/${id}`, {
    method: 'DELETE'
  });
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to delete task');
  }

  return data;
};

export const bulkDeleteTasks = async (ids) => {
  const response = await fetch(`${API_BASE}/tasks/bulk`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids })
  });
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to delete tasks');
  }

  return data;
};

export const bulkUpdateStatus = async (ids, status) => {
  const response = await fetch(`${API_BASE}/tasks/bulk/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids, status })
  });
  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to update status');
  }

  return data;
};