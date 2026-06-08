import React, { useEffect, useMemo, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import Navbar from '../components/Navbar';
import TaskForm from '../components/TaskForm';
import TaskList from '../components/TaskList';
import UserPanel from '../components/UserPanel';
import StatCard from '../components/StatCard';
import ConfirmDialog from '../components/ConfirmDialog';

export default function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskLoading, setTaskLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [confirmDialog, setConfirmDialog] = useState(null);

  const openCreateTaskModal = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  const openEditTaskModal = (task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const closeTaskModal = () => {
    setTaskModalOpen(false);
    setEditingTask(null);
  };

  const loadTasks = async () => {
    const response = await api.get('/tasks');
    setTasks(response.data.tasks || []);
  };

  const loadUsers = async () => {
    if (user?.role !== 'ADMIN') return;
    const response = await api.get('/admin/users');
    setUsers(response.data.users || []);
  };

  const refreshData = async () => {
    setPageLoading(true);
    try {
      await Promise.all([loadTasks(), loadUsers()]);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load dashboard data');
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.role]);

  const handleCreateOrUpdate = async (form, resetForm) => {
    setTaskLoading(true);

    try {
      if (editingTask) {
        const response = await api.put(`/tasks/${editingTask.id}`, form);
        setTasks((current) => current.map((task) => (task.id === editingTask.id ? response.data.task : task)));
        toast.success('Task updated successfully!');
      } else {
        const response = await api.post('/tasks', form);
        setTasks((current) => [response.data.task, ...current]);
        toast.success('Task created successfully!');
      }

      resetForm();
      closeTaskModal();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save task');
    } finally {
      setTaskLoading(false);
    }
  };

  const handleDeleteTask = (task) => {
    setConfirmDialog({
      title: 'Delete task?',
      message: `Are you sure you want to delete "${task.title}"? This action cannot be undone.`,
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await api.delete(`/tasks/${task.id}`);
          setTasks((current) => current.filter((item) => item.id !== task.id));
          toast.success('Task deleted successfully!');
          if (editingTask?.id === task.id) closeTaskModal();
        } catch (error) {
          toast.error(error.response?.data?.message || 'Failed to delete task');
        }
      },
      onCancel: () => setConfirmDialog(null),
    });
  };

  const handleDeleteUser = (targetUser) => {
    setConfirmDialog({
      title: 'Delete user?',
      message: `Are you sure you want to delete user "${targetUser.name}"? All their data will be removed.`,
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await api.delete(`/admin/users/${targetUser.id}`);
          setUsers((current) => current.filter((item) => item.id !== targetUser.id));
          toast.success('User deleted successfully!');
        } catch (error) {
          toast.error(error.response?.data?.message || 'Failed to delete user');
        }
      },
      onCancel: () => setConfirmDialog(null),
    });
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesQuery = [task.title, task.description, task.owner_name]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase());

      const matchesStatus = statusFilter === 'ALL' || task.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [tasks, query, statusFilter]);

  const stats = useMemo(() => {
    return {
      total: tasks.length,
      pending: tasks.filter((task) => task.status === 'PENDING').length,
      progress: tasks.filter((task) => task.status === 'IN_PROGRESS').length,
      done: tasks.filter((task) => task.status === 'COMPLETED').length,
    };
  }, [tasks]);

  if (pageLoading) {
    return (
      <div className="page-center">
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Navbar onCreateTask={openCreateTaskModal} />

      <main className="dashboard-grid">
        <section className="hero card">
          <div className="hero-header">
            <div>
              <span className="eyebrow">Dashboard</span>
              <h1>Welcome back, {user?.name}</h1>
              <p>
                Here's an overview of your tasks. You're logged in as <strong>{user?.role?.toLowerCase()}</strong>.
              </p>
            </div>
          </div>

          <div className="hero-grid">
            <StatCard title="Total" value={stats.total} note="All tasks" />
            <StatCard title="Pending" value={stats.pending} note="Waiting to start" />
            <StatCard title="In progress" value={stats.progress} note="Currently active" />
            <StatCard title="Completed" value={stats.done} note="Finished" />
          </div>
        </section>

        <section className="controls card">
          <input
            className="search-input"
            placeholder="Search tasks..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </section>

        <div className="two-column-layout">
          <TaskList
            tasks={filteredTasks}
            onEdit={openEditTaskModal}
            onDelete={handleDeleteTask}
            currentUser={user}
          />
        </div>

        {user?.role === 'ADMIN' ? (
          <UserPanel users={users} onDeleteUser={handleDeleteUser} currentUserId={user.id} />
        ) : null}
      </main>

      {taskModalOpen ? (
        <div className="modal-backdrop" role="presentation" onClick={closeTaskModal}>
          <section
            className="card form-card modal-content"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-form-title"
            onClick={(event) => event.stopPropagation()}
          >
            <TaskForm
              editingTask={editingTask}
              onCancelEdit={closeTaskModal}
              onSubmit={handleCreateOrUpdate}
              loading={taskLoading}
            />
          </section>
        </div>
      ) : null}

      {confirmDialog ? (
        <ConfirmDialog
          title={confirmDialog.title}
          message={confirmDialog.message}
          onConfirm={confirmDialog.onConfirm}
          onCancel={confirmDialog.onCancel}
        />
      ) : null}
    </div>
  );
}
