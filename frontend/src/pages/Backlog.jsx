import { useState, useEffect } from 'react';
import api from '../services/api';
import {
  ListFilter,
  Plus,
  Play,
  Calendar,
  AlertCircle,
  Layers,
  ArrowRight,
  X,
} from 'lucide-react';

export const Backlog = () => {
  const [sprints, setSprints] = useState([]);
  const [backlogData, setBacklogData] = useState({ tasks: [], totalPoints: 0, count: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create Sprint modal state
  const [isSprintModalOpen, setIsSprintModalOpen] = useState(false);
  const [sprintForm, setSprintForm] = useState({
    name: '',
    goal: '',
    startDate: '',
    endDate: '',
  });

  // Create Story modal state
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);
  const [targetSprintForStory, setTargetSprintForStory] = useState(null);
  const [storyForm, setStoryForm] = useState({
    title: '',
    description: '',
    issueType: 'Story',
    storyPoints: 3,
    priority: 'Medium',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [sprintRes, backlogRes] = await Promise.all([
        api.get('/sprints'),
        api.get('/sprints/backlog/items'),
      ]);

      if (sprintRes.data.success) {
        setSprints(sprintRes.data.data.sprints);
      }
      if (backlogRes.data.success) {
        setBacklogData(backlogRes.data.data);
      }
    } catch (err) {
      console.error('Failed to load backlog & sprints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateSprint = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/sprints', sprintForm);
      setIsSprintModalOpen(false);
      setSprintForm({ name: '', goal: '', startDate: '', endDate: '' });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create sprint');
    }
  };

  const handleStartSprint = async (sprintId) => {
    setError('');
    try {
      await api.patch(`/sprints/${sprintId}/start`);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start sprint');
    }
  };

  const handleCreateStory = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/tasks', {
        ...storyForm,
        sprint: targetSprintForStory,
      });
      setIsStoryModalOpen(false);
      setStoryForm({
        title: '',
        description: '',
        issueType: 'Story',
        storyPoints: 3,
        priority: 'Medium',
      });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create story');
    }
  };

  const handleMoveStory = async (taskId, sprintId) => {
    try {
      await api.patch(`/sprints/tasks/${taskId}/move`, { sprintId });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to move story');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-10 h-10 border-4 border-garden-lavender border-t-garden-slate rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-garden-moss tracking-tight">
            Sprint Planning & Product Backlog
          </h1>
          <p className="text-xs text-garden-stone mt-0.5">
            Organize user stories into time-boxed sprints with Fibonacci story points
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setTargetSprintForStory(null);
              setIsStoryModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl border border-garden-cream bg-white text-garden-moss hover:bg-garden-cream/40 text-xs font-bold transition-all"
          >
            + New Story
          </button>
          <button
            onClick={() => setIsSprintModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-garden-slate hover:bg-[#5e6194] text-white text-xs font-bold shadow-sm transition-all"
          >
            Create Sprint
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Sprints Containers */}
      <div className="space-y-4">
        {sprints.map((sprint) => {
          const isActive = sprint.status === 'Active';
          const isCompleted = sprint.status === 'Completed';

          return (
            <div
              key={sprint._id}
              className={`bg-white rounded-2xl border p-5 shadow-2xs ${
                isActive ? 'border-garden-slate ring-1 ring-garden-slate/20' : 'border-garden-cream/80'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-garden-cream/60">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                      isActive
                        ? 'bg-green-100 text-green-800'
                        : isCompleted
                        ? 'bg-gray-100 text-gray-700'
                        : 'bg-garden-cream text-garden-moss'
                    }`}
                  >
                    {sprint.status}
                  </span>
                  <h3 className="font-bold text-sm text-garden-moss">{sprint.name}</h3>
                  <span className="text-xs text-garden-stone">
                    ({sprint.taskCount || 0} stories • {sprint.totalStoryPoints || 0} story points)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-garden-stone">
                    {new Date(sprint.startDate).toLocaleDateString()} -{' '}
                    {new Date(sprint.endDate).toLocaleDateString()}
                  </span>

                  {sprint.status === 'Planned' && (
                    <button
                      onClick={() => handleStartSprint(sprint._id)}
                      className="px-3 py-1.5 rounded-lg bg-garden-slate hover:bg-[#5e6194] text-white text-[11px] font-bold flex items-center gap-1 shadow-2xs"
                    >
                      <Play className="w-3 h-3" /> Start Sprint
                    </button>
                  )}
                  {isActive && (
                    <a
                      href="/scrum/board"
                      className="px-3 py-1.5 rounded-lg bg-green-700 hover:bg-green-800 text-white text-[11px] font-bold"
                    >
                      View Board
                    </a>
                  )}
                </div>
              </div>

              {sprint.goal && (
                <p className="text-xs text-garden-stone mt-2 italic">Goal: "{sprint.goal}"</p>
              )}
            </div>
          );
        })}
      </div>

      {/* Product Backlog Section */}
      <div className="bg-white rounded-3xl p-6 border border-garden-cream shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-garden-cream/60 mb-4">
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-base text-garden-moss">Product Backlog</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-garden-cream text-garden-moss">
              {backlogData.count} stories ({backlogData.totalPoints} pts)
            </span>
          </div>
          <span className="text-xs text-garden-stone">
            Stories not yet committed to any sprint
          </span>
        </div>

        {backlogData.tasks.length === 0 ? (
          <div className="text-center py-10 text-xs text-garden-stone">
            Product backlog is empty. Click "+ New Story" to create backlog items.
          </div>
        ) : (
          <div className="space-y-2">
            {backlogData.tasks.map((task) => (
              <div
                key={task._id}
                className="p-3 rounded-xl border border-garden-cream/80 bg-[#faf8f5]/50 flex items-center justify-between gap-4 hover:bg-white transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-garden-cream text-garden-moss">
                    {task.issueType || 'Story'}
                  </span>
                  <span className="text-xs font-bold text-garden-moss">{task.title}</span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-bold text-garden-slate bg-garden-lavender/30 px-2 py-0.5 rounded">
                    {task.storyPoints || 1} pts
                  </span>

                  {/* Move to Sprint dropdown */}
                  <select
                    onChange={(e) => handleMoveStory(task._id, e.target.value)}
                    defaultValue=""
                    className="text-[11px] font-semibold bg-white border border-garden-cream rounded-lg px-2 py-1 text-garden-moss focus:outline-none"
                  >
                    <option value="" disabled>
                      Move to sprint...
                    </option>
                    {sprints
                      .filter((s) => s.status !== 'Completed')
                      .map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.name} ({s.status})
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Sprint Modal */}
      {isSprintModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full border border-garden-cream shadow-xl">
            <h2 className="text-lg font-bold text-garden-moss mb-4">Create New Sprint</h2>
            <form onSubmit={handleCreateSprint} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                  Sprint Name *
                </label>
                <input
                  type="text"
                  required
                  value={sprintForm.name}
                  onChange={(e) => setSprintForm({ ...sprintForm, name: e.target.value })}
                  placeholder="e.g. Sprint 1 - Authentication"
                  className="w-full px-4 py-2.5 rounded-xl border border-garden-cream text-xs text-garden-moss"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                  Sprint Goal
                </label>
                <textarea
                  rows="2"
                  value={sprintForm.goal}
                  onChange={(e) => setSprintForm({ ...sprintForm, goal: e.target.value })}
                  placeholder="What is the objective of this sprint?"
                  className="w-full px-4 py-2 rounded-xl border border-garden-cream text-xs text-garden-moss"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={sprintForm.startDate}
                    onChange={(e) => setSprintForm({ ...sprintForm, startDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-garden-cream text-xs text-garden-moss"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                    End Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={sprintForm.endDate}
                    onChange={(e) => setSprintForm({ ...sprintForm, endDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-garden-cream text-xs text-garden-moss"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsSprintModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-garden-cream text-xs font-semibold text-garden-stone"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-garden-slate text-white text-xs font-bold shadow-sm"
                >
                  Create Sprint
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Story Modal */}
      {isStoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full border border-garden-cream shadow-xl">
            <h2 className="text-lg font-bold text-garden-moss mb-4">Create User Story</h2>
            <form onSubmit={handleCreateStory} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={storyForm.title}
                  onChange={(e) => setStoryForm({ ...storyForm, title: e.target.value })}
                  placeholder="e.g. As a user, I want to reset my password"
                  className="w-full px-4 py-2.5 rounded-xl border border-garden-cream text-xs text-garden-moss"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                    Issue Type
                  </label>
                  <select
                    value={storyForm.issueType}
                    onChange={(e) => setStoryForm({ ...storyForm, issueType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-garden-cream text-xs text-garden-moss"
                  >
                    <option value="Story">Story</option>
                    <option value="Task">Task</option>
                    <option value="Bug">Bug</option>
                    <option value="Epic">Epic</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                    Story Points (Fibonacci)
                  </label>
                  <select
                    value={storyForm.storyPoints}
                    onChange={(e) => setStoryForm({ ...storyForm, storyPoints: parseInt(e.target.value, 10) })}
                    className="w-full px-3 py-2 rounded-xl border border-garden-cream text-xs text-garden-moss font-bold text-garden-slate"
                  >
                    {[1, 2, 3, 5, 8, 13, 21].map((pts) => (
                      <option key={pts} value={pts}>
                        {pts} pts
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsStoryModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-garden-cream text-xs font-semibold text-garden-stone"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-garden-slate text-white text-xs font-bold shadow-sm"
                >
                  Create Story
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
