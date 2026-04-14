import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import '../styles/dashboard.css';

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({ title: '', description: '' });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({ title: '', description: '' });
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data.tasks);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleAddTask = async (e) => {
    e.preventDefault();

    if (!newTask.title.trim()) {
      setMessage('Please enter a task title');
      setMessageType('error');
      return;
    }

    try {
      const response = await api.post('/tasks', newTask);
      setTasks([...tasks, response.data.task]);
      setNewTask({ title: '', description: '' });
      setMessage('Task added successfully');
      setMessageType('success');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error adding task');
      setMessageType('error');
    }
  };

  const handleDeleteTask = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api.delete(`/tasks/${id}`);
        setTasks(tasks.filter((task) => task._id !== id));
        setMessage('Task deleted successfully');
        setMessageType('success');
        setTimeout(() => setMessage(''), 3000);
      } catch (error) {
        setMessage('Error deleting task');
        setMessageType('error');
      }
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      const response = await api.put(`/tasks/${task._id}`, {
        completed: !task.completed,
      });
      setTasks(tasks.map((t) => (t._id === task._id ? response.data.task : t)));
      setMessage(
        response.data.task.completed
          ? 'Task marked as completed'
          : 'Task marked as pending'
      );
      setMessageType('success');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error updating task');
      setMessageType('error');
    }
  };

  const startEditing = (task) => {
    setEditingId(task._id);
    setEditData({ title: task.title, description: task.description });
  };

  const handleSaveEdit = async (id) => {
    if (!editData.title.trim()) {
      setMessage('Please enter a task title');
      setMessageType('error');
      return;
    }

    try {
      const response = await api.put(`/tasks/${id}`, editData);
      setTasks(tasks.map((t) => (t._id === id ? response.data.task : t)));
      setEditingId(null);
      setMessage('Task updated successfully');
      setMessageType('success');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error updating task');
      setMessageType('error');
    }
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditData({ title: '', description: '' });
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'completed') return task.completed;
    if (filter === 'pending') return !task.completed;
    return true;
  });

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>Task Manager</h1>
          <div className="user-info">
            <p>Welcome, {user?.name}!</p>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>

        {message && (
          <div className={`alert alert-${messageType}`}>{message}</div>
        )}

        <div className="add-task-section">
          <h2>Add New Task</h2>
          <form onSubmit={handleAddTask} className="task-form">
            <input
              type="text"
              placeholder="Task title"
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            />
            <textarea
              placeholder="Task description (optional)"
              value={newTask.description}
              onChange={(e) =>
                setNewTask({ ...newTask, description: e.target.value })
              }
              rows="3"
            />
            <button type="submit">Add Task</button>
          </form>
        </div>

        <div>
          <div className="filters">
            <button
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All Tasks ({tasks.length})
            </button>
            <button
              className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
              onClick={() => setFilter('pending')}
            >
              Pending ({tasks.filter((t) => !t.completed).length})
            </button>
            <button
              className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
              onClick={() => setFilter('completed')}
            >
              Completed ({tasks.filter((t) => t.completed).length})
            </button>
          </div>

          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <p>No tasks found. Create one to get started!</p>
            </div>
          ) : (
            <div className="tasks-list">
              {filteredTasks.map((task) => (
                <div key={task._id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                  {editingId === task._id ? (
                    <div className="edit-form" style={{ width: '100%' }}>
                      <h3>Edit Task</h3>
                      <input
                        type="text"
                        value={editData.title}
                        onChange={(e) =>
                          setEditData({ ...editData, title: e.target.value })
                        }
                        placeholder="Task title"
                        style={{
                          width: '100%',
                          padding: '8px',
                          marginBottom: '10px',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                        }}
                      />
                      <textarea
                        value={editData.description}
                        onChange={(e) =>
                          setEditData({ ...editData, description: e.target.value })
                        }
                        placeholder="Task description"
                        rows="3"
                        style={{
                          width: '100%',
                          padding: '8px',
                          marginBottom: '10px',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          fontFamily: 'inherit',
                        }}
                      />
                      <div className="form-buttons">
                        <button
                          className="save-btn"
                          onClick={() => handleSaveEdit(task._id)}
                        >
                          Save
                        </button>
                        <button className="cancel-btn" onClick={cancelEditing}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="task-content">
                        <h3 className="task-title">{task.title}</h3>
                        {task.description && (
                          <p className="task-description">{task.description}</p>
                        )}
                        <p className="task-date">
                          Created: {new Date(task.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="task-actions">
                        <button
                          className={`task-actions button-${
                            task.completed ? 'incomplete' : 'complete'
                          }`}
                          onClick={() => handleToggleComplete(task)}
                        >
                          {task.completed ? 'Undo' : 'Complete'}
                        </button>
                        <button
                          className="task-actions button-edit"
                          onClick={() => startEditing(task)}
                        >
                          Edit
                        </button>
                        <button
                          className="task-actions button-delete"
                          onClick={() => handleDeleteTask(task._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
