import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import {
  Search,
  Filter,
  Plus,
  Trash2,
  Edit3,
  CheckCircle,
  RotateCcw,
  Calendar,
  AlertCircle,
  X,
  ChevronLeft,
  ChevronRight,
  Flag,
} from 'lucide-react';

export const Tasks = () => {
  const [searchParams] = useSearchParams();

  // Task list states
  const [tasks, setTasks] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 9, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);

  // Modal states for Create / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    status: 'Pending',
    dueDate: '',
  });
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete confirmation modal state
  const [deletingTaskId, setDeletingTaskId] = useState(null);

  // Fetch Tasks with filters
  const fetchTasks = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);
      if (priorityFilter) params.append('priority', priorityFilter);
      params.append('sortBy', sortBy);
      params.append('order', order);
      params.append('page', page);
      params.append('limit', 9);

      const res = await api.get(`/tasks?${params.toString()}`);
      if (res.data.success) {
        setTasks(res.data.data);
        setMeta(res.data.meta);
      }
    } catch (err) {
      console.error('Failed to load tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [search, statusFilter, priorityFilter, sortBy, order, page]);

  // Open modal if URL query has ?action=new
  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      openCreateModal();
    }
  }, [searchParams]);

  const openCreateModal = () => {
    setEditingTask(null);
    setFormData({
      title: '',
      description: '',
      priority: 'Medium',
      status: 'Pending',
      dueDate: '',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        status: formData.status,
        dueDate: formData.dueDate ? formData.dueDate : null,
      };

      if (editingTask) {
        await api.patch(`/tasks/${editingTask._id}`, payload);
      } else {
        await api.post('/tasks', payload);
      }

      setIsModalOpen(false);
      fetchTasks();
    } catch (err) {
      setFormError(
        err.response?.data?.message || 'Error processing request'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleComplete = async (taskId, currentStatus) => {
    try {
      if (currentStatus === 'Completed') {
        await api.patch(`/tasks/${taskId}/reopen`);
      } else {
        await api.patch(`/tasks/${taskId}/complete`);
      }
      fetchTasks();
    } catch (err) {
      console.error('Toggle complete error:', err);
    }
  };

  const handleDelete = async () => {
    if (!deletingTaskId) return;
    try {
      await api.delete(`/tasks/${deletingTaskId}`);
      setDeletingTaskId(null);
      fetchTasks();
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'High':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'Medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Low':
      default:
        return 'bg-slate-50 text-garden-slate border-garden-lavender/40';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-800';
      case 'In Progress':
        return 'bg-amber-100 text-amber-800';
      case 'Pending':
      default:
        return 'bg-garden-cream/80 text-garden-moss';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-garden-moss tracking-tight">Task Management</h1>
          <p className="text-xs text-garden-stone mt-0.5">
            View, filter, create, and organize your tasks
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-garden-slate hover:bg-[#5e6194] text-white text-sm font-semibold shadow-sm transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Task
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-garden-cream/80 shadow-xs flex flex-col md:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-garden-stone absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by task title or description..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-garden-cream/80 bg-[#faf8f5]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-garden-slate/30 text-sm text-garden-moss"
          />
        </div>

        {/* Status Filter */}
        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-garden-cream/80 bg-[#faf8f5]/60 text-xs font-semibold text-garden-moss focus:outline-none focus:ring-2 focus:ring-garden-slate/30"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-garden-cream/80 bg-[#faf8f5]/60 text-xs font-semibold text-garden-moss focus:outline-none focus:ring-2 focus:ring-garden-slate/30"
          >
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>

          {/* Sort By */}
          <select
            value={`${sortBy}-${order}`}
            onChange={(e) => {
              const [sb, ord] = e.target.value.split('-');
              setSortBy(sb);
              setOrder(ord);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-garden-cream/80 bg-[#faf8f5]/60 text-xs font-semibold text-garden-moss focus:outline-none focus:ring-2 focus:ring-garden-slate/30"
          >
            <option value="createdAt-desc">Newest First</option>
            <option value="createdAt-asc">Oldest First</option>
            <option value="dueDate-asc">Due Date (Earliest)</option>
            <option value="dueDate-desc">Due Date (Latest)</option>
            <option value="title-asc">Title (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Task Cards Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-10 h-10 border-4 border-garden-lavender border-t-garden-slate rounded-full animate-spin"></div>
        </div>
      ) : tasks.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-garden-cream/80 shadow-xs">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-garden-cream/60 flex items-center justify-center text-garden-moss mb-3">
            <CheckCircle className="w-7 h-7 text-garden-stone" />
          </div>
          <h3 className="font-bold text-base text-garden-moss">No tasks found</h3>
          <p className="text-xs text-garden-stone max-w-sm mx-auto mt-1">
            {search || statusFilter || priorityFilter
              ? 'No tasks match your current filter criteria. Try clearing filters.'
              : 'You have not added any tasks yet. Click the "New Task" button to create your first task.'}
          </p>
          {(search || statusFilter || priorityFilter) && (
            <button
              onClick={() => {
                setSearch('');
                setStatusFilter('');
                setPriorityFilter('');
              }}
              className="mt-4 px-4 py-2 text-xs font-bold text-garden-slate bg-garden-lavender/20 rounded-xl hover:bg-garden-lavender/40 transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((task) => {
            const isCompleted = task.status === 'Completed';
            return (
              <div
                key={task._id}
                className={`p-5 rounded-2xl bg-white border border-garden-cream/80 shadow-xs flex flex-col justify-between transition-all hover:shadow-md ${
                  isCompleted ? 'opacity-80 bg-[#faf8f5]/40' : ''
                }`}
              >
                <div>
                  {/* Badges Header */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${getPriorityBadge(
                        task.priority
                      )}`}
                    >
                      {task.priority} Priority
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${getStatusBadge(
                        task.status
                      )}`}
                    >
                      {task.status}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3
                    className={`font-bold text-base text-garden-moss leading-snug ${
                      isCompleted ? 'line-through text-garden-stone' : ''
                    }`}
                  >
                    {task.title}
                  </h3>
                  {task.description && (
                    <p className="text-xs text-garden-stone mt-2 line-clamp-3">
                      {task.description}
                    </p>
                  )}
                </div>

                {/* Footer with Due Date & Action Buttons */}
                <div className="mt-5 pt-4 border-t border-garden-cream/60 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-garden-stone">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {task.dueDate
                        ? new Date(task.dueDate).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : 'No due date'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {/* Complete / Reopen Toggle */}
                    <button
                      onClick={() => handleToggleComplete(task._id, task.status)}
                      title={isCompleted ? 'Reopen Task' : 'Mark Completed'}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        isCompleted
                          ? 'border-amber-200 text-amber-700 hover:bg-amber-50'
                          : 'border-green-200 text-green-700 hover:bg-green-50'
                      }`}
                    >
                      {isCompleted ? (
                        <RotateCcw className="w-3.5 h-3.5" />
                      ) : (
                        <CheckCircle className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {/* Edit */}
                    <button
                      onClick={() => openEditModal(task)}
                      title="Edit Task"
                      className="p-1.5 rounded-lg border border-garden-cream text-garden-slate hover:bg-garden-lavender/20 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => setDeletingTaskId(task._id)}
                      title="Delete Task"
                      className="p-1.5 rounded-lg border border-red-100 text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {meta.totalPages > 1 && (
        <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl border border-garden-cream/80 text-xs text-garden-stone">
          <div>
            Showing <span className="font-bold text-garden-moss">{tasks.length}</span> of{' '}
            <span className="font-bold text-garden-moss">{meta.total}</span> tasks
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-2 rounded-xl border border-garden-cream/80 hover:bg-[#faf8f5] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-bold text-garden-moss px-2">
              Page {meta.page} of {meta.totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              disabled={page >= meta.totalPages}
              className="p-2 rounded-xl border border-garden-cream/80 hover:bg-[#faf8f5] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-lg w-full border border-garden-cream shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-garden-cream/60 mb-6">
              <h2 className="text-lg font-bold text-garden-moss">
                {editingTask ? 'Edit Task' : 'Create New Task'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-garden-stone hover:bg-garden-cream/40"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Design database schema"
                  className="w-full px-4 py-2.5 rounded-xl border border-garden-cream bg-[#faf8f5]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-garden-slate/30 text-sm text-garden-moss"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Additional context or checklist..."
                  className="w-full px-4 py-2.5 rounded-xl border border-garden-cream bg-[#faf8f5]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-garden-slate/30 text-sm text-garden-moss"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                    Priority
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-garden-cream bg-[#faf8f5]/60 text-xs font-semibold text-garden-moss focus:outline-none focus:ring-2 focus:ring-garden-slate/30"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-garden-cream bg-[#faf8f5]/60 text-xs font-semibold text-garden-moss focus:outline-none focus:ring-2 focus:ring-garden-slate/30"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-garden-cream bg-[#faf8f5]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-garden-slate/30 text-sm text-garden-moss"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-garden-cream text-xs font-semibold text-garden-stone hover:bg-[#faf8f5]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-garden-slate hover:bg-[#5e6194] text-white text-xs font-bold shadow-sm transition-all disabled:opacity-60"
                >
                  {isSubmitting ? 'Saving...' : editingTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingTaskId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-garden-cream shadow-xl text-center">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-garden-moss">Delete this task?</h3>
            <p className="text-xs text-garden-stone mt-1">
              This action cannot be undone. The task will be permanently removed.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                onClick={() => setDeletingTaskId(null)}
                className="px-4 py-2 rounded-xl border border-garden-cream text-xs font-semibold text-garden-stone hover:bg-[#faf8f5]"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
