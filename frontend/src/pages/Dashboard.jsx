import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  ListTodo,
  TrendingUp,
  ArrowRight,
  PlusCircle,
  Calendar,
  Layers,
} from 'lucide-react';

export const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [statsRes, tasksRes] = await Promise.all([
          api.get('/tasks/stats'),
          api.get('/tasks?page=1&limit=5&sortBy=createdAt&order=desc'),
        ]);

        if (statsRes.data.success) {
          setStats(statsRes.data.data.stats);
        }
        if (tasksRes.data.success) {
          setRecentTasks(tasksRes.data.data);
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-garden-lavender border-t-garden-slate rounded-full animate-spin"></div>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Tasks',
      value: stats?.totalTasks || 0,
      icon: ListTodo,
      bg: 'bg-white',
      borderColor: 'border-garden-cream',
      textColor: 'text-garden-moss',
      iconBg: 'bg-garden-cream/60',
      iconColor: 'text-garden-moss',
    },
    {
      label: 'Completed Tasks',
      value: stats?.completedTasks || 0,
      icon: CheckCircle2,
      bg: 'bg-white',
      borderColor: 'border-green-100',
      textColor: 'text-green-700',
      iconBg: 'bg-green-50',
      iconColor: 'text-green-600',
    },
    {
      label: 'Pending / In Progress',
      value: stats?.pendingTasks || 0,
      icon: Clock,
      bg: 'bg-white',
      borderColor: 'border-amber-100',
      textColor: 'text-amber-700',
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
    },
    {
      label: 'Overdue Tasks',
      value: stats?.overdueTasks || 0,
      icon: AlertTriangle,
      bg: 'bg-white',
      borderColor: 'border-red-100',
      textColor: 'text-red-700',
      iconBg: 'bg-red-50',
      iconColor: 'text-red-600',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header Banner with Garden Folk aesthetics */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-garden-slate to-[#555887] text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/20 text-garden-cream uppercase tracking-wider">
            Workspace Overview
          </span>
          <h1 className="text-2xl md:text-3xl font-bold mt-2 tracking-tight">
            Hello, {user?.name} 👋
          </h1>
          <p className="text-sm text-garden-lavender mt-1">
            You've completed {stats?.completionPercentage || 0}% of all assigned tasks. Keep up the momentum!
          </p>
        </div>

        <Link
          to="/tasks?action=new"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-garden-cream text-garden-moss hover:bg-white font-bold text-sm shadow transition-all self-start md:self-auto cursor-pointer"
        >
          <PlusCircle className="w-4 h-4 text-garden-slate" />
          Create New Task
        </Link>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className={`p-6 rounded-2xl border ${card.borderColor} ${card.bg} shadow-xs flex items-center justify-between`}
            >
              <div>
                <p className="text-xs font-bold text-garden-stone uppercase tracking-wider">{card.label}</p>
                <p className={`text-3xl font-extrabold mt-1 ${card.textColor}`}>{card.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-2xl ${card.iconBg} flex items-center justify-center ${card.iconColor}`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Progress & Breakdown Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Completion Progress Bar */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-garden-cream/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-garden-moss text-base flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-garden-slate" />
                Completion Rate
              </h3>
              <span className="text-xs font-extrabold text-garden-slate">
                {stats?.completionPercentage || 0}%
              </span>
            </div>
            <p className="text-xs text-garden-stone mt-1">
              Overall completion progress across all your tasks
            </p>

            <div className="w-full bg-[#f0ece3] rounded-full h-3 mt-6 overflow-hidden">
              <div
                className="bg-garden-slate h-3 rounded-full transition-all duration-700 ease-out"
                style={{ width: `${stats?.completionPercentage || 0}%` }}
              ></div>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-garden-cream/60 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-garden-stone">Completed</span>
              <span className="font-bold text-green-700">{stats?.completedTasks || 0}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-garden-stone">Pending</span>
              <span className="font-bold text-amber-700">{stats?.pendingTasks || 0}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-garden-stone">Overdue</span>
              <span className="font-bold text-red-600">{stats?.overdueTasks || 0}</span>
            </div>
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-garden-cream/80 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-garden-moss text-base flex items-center gap-2">
              <Layers className="w-5 h-5 text-garden-slate" />
              Priority Distribution
            </h3>
            <p className="text-xs text-garden-stone mt-1">
              Distribution of workload based on priority tiers
            </p>

            <div className="mt-6 space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1 font-semibold">
                  <span className="text-red-700">High Priority</span>
                  <span className="text-garden-stone">{stats?.priorityBreakdown?.High || 0}</span>
                </div>
                <div className="w-full bg-[#f0ece3] rounded-full h-2">
                  <div
                    className="bg-red-500 h-2 rounded-full"
                    style={{
                      width: `${
                        stats?.totalTasks > 0
                          ? ((stats?.priorityBreakdown?.High || 0) / stats.totalTasks) * 100
                          : 0
                      }%`,
                    }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1 font-semibold">
                  <span className="text-amber-700">Medium Priority</span>
                  <span className="text-garden-stone">{stats?.priorityBreakdown?.Medium || 0}</span>
                </div>
                <div className="w-full bg-[#f0ece3] rounded-full h-2">
                  <div
                    className="bg-amber-500 h-2 rounded-full"
                    style={{
                      width: `${
                        stats?.totalTasks > 0
                          ? ((stats?.priorityBreakdown?.Medium || 0) / stats.totalTasks) * 100
                          : 0
                      }%`,
                    }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1 font-semibold">
                  <span className="text-garden-moss">Low Priority</span>
                  <span className="text-garden-stone">{stats?.priorityBreakdown?.Low || 0}</span>
                </div>
                <div className="w-full bg-[#f0ece3] rounded-full h-2">
                  <div
                    className="bg-garden-slate h-2 rounded-full"
                    style={{
                      width: `${
                        stats?.totalTasks > 0
                          ? ((stats?.priorityBreakdown?.Low || 0) / stats.totalTasks) * 100
                          : 0
                      }%`,
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-garden-cream/60 text-[11px] text-garden-stone text-center">
            Updated in real-time from MongoDB Aggregation
          </div>
        </div>

        {/* Recent Tasks List Preview */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-garden-cream/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-garden-moss text-base">Recent Tasks</h3>
              <Link to="/tasks" className="text-xs font-bold text-garden-slate hover:underline flex items-center gap-1">
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentTasks.length === 0 ? (
              <div className="text-center py-8 text-xs text-garden-stone">
                No tasks found. Create your first task to get started!
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentTasks.map((task) => (
                  <Link
                    key={task._id}
                    to="/tasks"
                    className="block p-3 rounded-xl border border-garden-cream/60 hover:border-garden-slate/40 hover:bg-[#faf8f5] transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-garden-moss truncate max-w-[160px]">
                        {task.title}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                          task.status === 'Completed'
                            ? 'bg-green-100 text-green-800'
                            : task.status === 'In Progress'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-garden-cream text-garden-moss'
                        }`}
                      >
                        {task.status}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/tasks"
            className="w-full mt-4 py-2.5 text-center text-xs font-bold text-garden-slate bg-garden-lavender/20 hover:bg-garden-lavender/40 rounded-xl transition-all"
          >
            Manage Task Board
          </Link>
        </div>
      </div>
    </div>
  );
};
