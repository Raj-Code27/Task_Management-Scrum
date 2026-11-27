import { useState, useEffect } from 'react';
import api from '../services/api';
import {
  Kanban,
  CheckCircle2,
  Clock,
  Play,
  CheckSquare,
  AlertCircle,
  Plus,
  ArrowRight,
  TrendingUp,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

export const ScrumBoard = () => {
  const [activeSprintData, setActiveSprintData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [burndown, setBurndown] = useState(null);
  const [actionError, setActionError] = useState('');
  const [completingSprint, setCompletingSprint] = useState(false);
  const [retroData, setRetroData] = useState({
    whatWentWell: '',
    whatToImprove: '',
    actionItems: '',
  });

  const columns = ['To Do', 'In Progress', 'In Review', 'Done'];

  const fetchActiveBoard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/sprints/active');
      if (res.data.success && res.data.data) {
        setActiveSprintData(res.data.data);
        // Fetch burndown metrics for this active sprint
        const burnRes = await api.get(`/sprints/${res.data.data.sprint._id}/burndown`);
        if (burnRes.data.success) {
          setBurndown(burnRes.data.data);
        }
      } else {
        setActiveSprintData(null);
        setBurndown(null);
      }
    } catch (err) {
      console.error('Failed to load active sprint board:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveBoard();
  }, []);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.patch(`/sprints/tasks/${taskId}/status`, {
        scrumStatus: newStatus,
      });
      fetchActiveBoard();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to update story status');
    }
  };

  const handleCompleteSprint = async (e) => {
    e.preventDefault();
    if (!activeSprintData?.sprint) return;
    try {
      await api.patch(`/sprints/${activeSprintData.sprint._id}/complete`, {
        retrospective: retroData,
      });
      setCompletingSprint(false);
      fetchActiveBoard();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to complete sprint');
    }
  };

  const getIssueBadge = (type) => {
    switch (type) {
      case 'Bug':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'Task':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Epic':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Story':
      default:
        return 'bg-garden-cream text-garden-moss border-garden-stone/30';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-10 h-10 border-4 border-garden-lavender border-t-garden-slate rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!activeSprintData) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-garden-cream shadow-xs max-w-xl mx-auto my-12">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-garden-lavender/30 flex items-center justify-center text-garden-slate mb-4">
          <Kanban className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-garden-moss">No Active Sprint</h2>
        <p className="text-xs text-garden-stone mt-2 leading-relaxed">
          There is currently no active sprint running. Go to the Sprint Planning / Backlog page to start a planned sprint or schedule user stories.
        </p>
        <a
          href="/scrum/backlog"
          className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-xl bg-garden-slate hover:bg-[#5e6194] text-white text-xs font-bold transition-all shadow-sm"
        >
          Go to Sprint Planning <ArrowRight className="w-4 h-4" />
        </a>
      </div>
    );
  }

  const { sprint, tasks } = activeSprintData;

  return (
    <div className="space-y-6">
      {/* Sprint Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-garden-cream shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-green-100 text-green-800">
              Active Sprint
            </span>
            <span className="text-xs text-garden-stone">
              Ends {new Date(sprint.endDate).toLocaleDateString()}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-garden-moss mt-1.5">{sprint.name}</h1>
          {sprint.goal && (
            <p className="text-xs text-garden-stone mt-1 italic">
              Goal: "{sprint.goal}"
            </p>
          )}
        </div>

        <div className="flex items-center gap-4">
          {burndown && (
            <div className="text-right hidden sm:block">
              <span className="text-xs text-garden-stone block">Sprint Velocity</span>
              <span className="text-sm font-extrabold text-garden-moss">
                {burndown.doneStoryPoints} / {burndown.totalStoryPoints} pts ({burndown.completionPercentage}%)
              </span>
            </div>
          )}
          <button
            onClick={() => setCompletingSprint(true)}
            className="px-4 py-2.5 rounded-xl bg-garden-slate hover:bg-[#5e6194] text-white text-xs font-bold shadow-sm transition-all"
          >
            Complete Sprint
          </button>
        </div>
      </div>

      {actionError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{actionError}</span>
        </div>
      )}

      {/* 4-Column Scrum Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {columns.map((column) => {
          const columnTasks = tasks.filter((t) => t.scrumStatus === column);
          const colPoints = columnTasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0);

          return (
            <div
              key={column}
              className="bg-[#f7f5ef] rounded-2xl p-4 border border-garden-cream/80 flex flex-col min-h-[500px]"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-3 border-b border-garden-cream/80 mb-3">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-garden-moss">
                    {column}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-garden-stone shadow-2xs">
                    {columnTasks.length}
                  </span>
                </div>
                <span className="text-[10px] font-bold text-garden-slate bg-garden-lavender/30 px-2 py-0.5 rounded-md">
                  {colPoints} pts
                </span>
              </div>

              {/* Task Cards */}
              <div className="space-y-3 flex-1 overflow-y-auto">
                {columnTasks.length === 0 ? (
                  <div className="h-32 flex items-center justify-center border-2 border-dashed border-garden-cream/80 rounded-xl text-[11px] text-garden-stone">
                    No stories in {column}
                  </div>
                ) : (
                  columnTasks.map((task) => (
                    <div
                      key={task._id}
                      className="bg-white p-4 rounded-xl border border-garden-cream shadow-2xs hover:shadow-sm transition-all space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-md border ${getIssueBadge(
                            task.issueType
                          )}`}
                        >
                          {task.issueType || 'Story'}
                        </span>
                        <span className="text-[10px] font-extrabold text-garden-slate bg-garden-lavender/20 px-2 py-0.5 rounded-md">
                          {task.storyPoints || 1} pts
                        </span>
                      </div>

                      <h4 className="text-xs font-bold text-garden-moss leading-snug">
                        {task.title}
                      </h4>
                      {task.description && (
                        <p className="text-[11px] text-garden-stone line-clamp-2">
                          {task.description}
                        </p>
                      )}

                      {/* Status Transition Selector */}
                      <div className="pt-2 border-t border-garden-cream/60 flex items-center justify-between">
                        <span className="text-[10px] text-garden-stone">Move to:</span>
                        <select
                          value={task.scrumStatus}
                          onChange={(e) => handleStatusChange(task._id, e.target.value)}
                          className="text-[10px] font-semibold bg-[#faf8f5] border border-garden-cream rounded-md px-2 py-1 text-garden-moss focus:outline-none"
                        >
                          {columns.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Complete Sprint Modal with Retrospective */}
      {completingSprint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-lg w-full border border-garden-cream shadow-xl">
            <h2 className="text-lg font-bold text-garden-moss">Complete Sprint & Retrospective</h2>
            <p className="text-xs text-garden-stone mt-1">
              Any stories not marked as 'Done' will automatically be moved back to the Product Backlog.
            </p>

            <form onSubmit={handleCompleteSprint} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                  What went well?
                </label>
                <textarea
                  rows="2"
                  value={retroData.whatWentWell}
                  onChange={(e) => setRetroData({ ...retroData, whatWentWell: e.target.value })}
                  placeholder="e.g. Clean API design, good team velocity..."
                  className="w-full px-3 py-2 rounded-xl border border-garden-cream bg-[#faf8f5]/60 text-xs text-garden-moss"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                  What could be improved?
                </label>
                <textarea
                  rows="2"
                  value={retroData.whatToImprove}
                  onChange={(e) => setRetroData({ ...retroData, whatToImprove: e.target.value })}
                  placeholder="e.g. Better story point estimations..."
                  className="w-full px-3 py-2 rounded-xl border border-garden-cream bg-[#faf8f5]/60 text-xs text-garden-moss"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                  Action Items for next sprint
                </label>
                <textarea
                  rows="2"
                  value={retroData.actionItems}
                  onChange={(e) => setRetroData({ ...retroData, actionItems: e.target.value })}
                  placeholder="e.g. Schedule backlog refinement on Monday..."
                  className="w-full px-3 py-2 rounded-xl border border-garden-cream bg-[#faf8f5]/60 text-xs text-garden-moss"
                ></textarea>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setCompletingSprint(false)}
                  className="px-4 py-2 rounded-xl border border-garden-cream text-xs font-semibold text-garden-stone"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-garden-slate text-white text-xs font-bold shadow-sm"
                >
                  Confirm & Complete
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
