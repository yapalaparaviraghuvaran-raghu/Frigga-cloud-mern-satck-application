import { memo, useCallback } from 'react';
import { formatDistanceToNow, parseISO } from 'date-fns';

const TaskItem = ({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  onSelect,
  isSelected
}) => {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed';

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'status-completed';
      case 'in-progress': return 'status-in-progress';
      default: return 'status-pending';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'priority-high';
      case 'medium': return 'priority-medium';
      default: return 'priority-low';
    }
  };

  const statusLabels = {
    pending: 'Pending',
    'in-progress': 'In Progress',
    completed: 'Completed'
  };

  const priorityLabels = {
    low: 'Low',
    medium: 'Medium',
    high: 'High'
  };

  const handleStatusChange = useCallback((e) => {
    onStatusChange(task._id, e.target.value);
  }, [onStatusChange, task._id]);

  const handleEdit = useCallback((event) => {
    event.stopPropagation();
    onEdit(task);
  }, [onEdit, task]);

  const handleDelete = useCallback((event) => {
    event.stopPropagation();
    onDelete(task._id);
  }, [onDelete, task._id]);

  const handleSelect = useCallback(() => {
    onSelect(task._id);
  }, [onSelect, task._id]);

  return (
    <div
      className={`task-item ${getStatusColor(task.status)} ${isOverdue ? 'overdue' : ''} ${isSelected ? 'selected' : ''}`}
      onClick={handleSelect}
    >
      <div className="task-header">
        <input
          type="checkbox"
          className="task-select-checkbox"
          checked={isSelected}
          onChange={handleSelect}
          onClick={(e) => e.stopPropagation()}
        />
        <h3 className="task-title">{task.title}</h3>
        <div className="task-badges">
          <span className={`status-badge ${getStatusColor(task.status)}`}>
            {statusLabels[task.status]}
          </span>
          <span className={`priority-badge ${getPriorityColor(task.priority)}`}>
            {priorityLabels[task.priority]}
          </span>
        </div>
      </div>

      {task.description && (
        <p className="task-description">{task.description}</p>
      )}

      <div className="task-meta">
        {task.dueDate && (
          <span className={`due-date ${isOverdue ? 'overdue' : ''}`}>
            📅 Due: {formatDistanceToNow(parseISO(task.dueDate), { addSuffix: true })}
          </span>
        )}
        <span className="created-date">
          Created: {formatDistanceToNow(parseISO(task.createdAt), { addSuffix: true })}
        </span>
      </div>

      <div className="task-actions">
        <select
          value={task.status}
          onChange={handleStatusChange}
          className="status-select"
          onClick={(e) => e.stopPropagation()}
        >
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <button className="btn btn-secondary btn-sm" onClick={handleEdit}>
          Edit
        </button>
        <button className="btn btn-danger btn-sm" onClick={handleDelete}>
          Delete
        </button>
      </div>
    </div>
  );
};

export default memo(TaskItem);