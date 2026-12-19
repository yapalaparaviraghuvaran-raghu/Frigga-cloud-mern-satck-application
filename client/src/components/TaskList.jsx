import TaskItem from './TaskItem';

const TaskList = ({
  tasks,
  onEdit,
  onDelete,
  onStatusChange,
  selectedIds,
  onSelect
}) => {
  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <p>No tasks found. Create your first task!</p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map(task => (
        <TaskItem
          key={task._id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
          isSelected={selectedIds.has(task._id)}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
};

export default TaskList;