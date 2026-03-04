import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import StatsCard from "@/components/StatsCard";
import {
  CheckSquare,
  Clock,
  Target,
  TrendingUp,
  Calendar,
  Plus,
} from "lucide-react";
import useUser from "@/utils/useUser";

export default function DashboardPage() {
  const { data: user } = useUser();
  const [stats, setStats] = useState(null);
  const [upcomingTasks, setUpcomingTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [analyticsRes, tasksRes] = await Promise.all([
        fetch("/api/analytics"),
        fetch("/api/tasks"),
      ]);

      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        setStats(analyticsData);
      }

      if (tasksRes.ok) {
        const tasksData = await tasksRes.json();
        const upcoming = tasksData.tasks
          .filter((task) => task.status !== "completed" && task.due_date)
          .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
          .slice(0, 5);
        setUpcomingTasks(upcoming);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return "Tomorrow";
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-[#0D0D0D] dark:text-white mb-2 font-libre-caslon">
            Welcome back, {user?.name || "Student"}!
          </h1>
          <p className="text-[#6F6E6B] dark:text-[#B0B0B0]">
            Here's your study progress overview
          </p>
        </div>

        {/* Stats Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040] h-32"
              ></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Total Tasks"
              value={stats?.taskStats?.total_tasks || 0}
              icon={CheckSquare}
              color="#8B70F6"
            />
            <StatsCard
              title="Completed"
              value={stats?.taskStats?.completed_tasks || 0}
              icon={Target}
              color="#4ECDC4"
            />
            <StatsCard
              title="Study Hours"
              value={Math.floor(
                (stats?.totalStudyTime?.total_minutes || 0) / 60,
              )}
              icon={Clock}
              color="#FF6B6B"
            />
            <StatsCard
              title="This Week"
              value={stats?.weeklyActivity?.length || 0}
              icon={TrendingUp}
              color="#FFA07A"
            />
          </div>
        )}

        {/* Upcoming Tasks */}
        <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040] mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-[#0D0D0D] dark:text-white">
              Upcoming Tasks
            </h2>
            <a
              href="/tasks"
              className="px-4 py-2 rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] text-white font-medium text-sm transition-colors flex items-center gap-2"
            >
              <Plus size={18} />
              Add Task
            </a>
          </div>

          {upcomingTasks.length === 0 ? (
            <div className="text-center py-12">
              <Calendar
                size={48}
                className="mx-auto mb-4 text-[#E0E0E0] dark:text-[#404040]"
              />
              <p className="text-[#6F6E6B] dark:text-[#B0B0B0]">
                No upcoming tasks. Create one to get started!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-[#F5F4F0] dark:bg-[#262626] hover:bg-[#ECEAE7] dark:hover:bg-[#333333] transition-colors"
                >
                  <div
                    className="w-1 h-12 rounded-full"
                    style={{ backgroundColor: task.subject_color || "#8B70F6" }}
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-[#0D0D0D] dark:text-white truncate">
                      {task.title}
                    </h3>
                    <p className="text-sm text-[#6F6E6B] dark:text-[#B0B0B0]">
                      {task.subject_name || "No subject"}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-[#8B70F6]">
                      {formatDate(task.due_date)}
                    </div>
                    <div className="text-xs text-[#6F6E6B] dark:text-[#B0B0B0] capitalize">
                      {task.priority}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <a
            href="/subjects"
            className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040] hover:border-[#8B70F6] dark:hover:border-[#8B70F6] transition-colors group"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#8B70F6]/10 flex items-center justify-center mb-4 group-hover:bg-[#8B70F6]/20 transition-colors">
              <CheckSquare size={24} className="text-[#8B70F6]" />
            </div>
            <h3 className="text-lg font-semibold text-[#0D0D0D] dark:text-white mb-2">
              Manage Subjects
            </h3>
            <p className="text-sm text-[#6F6E6B] dark:text-[#B0B0B0]">
              Add or edit your study subjects
            </p>
          </a>

          <a
            href="/pomodoro"
            className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040] hover:border-[#8B70F6] dark:hover:border-[#8B70F6] transition-colors group"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#FF6B6B]/10 flex items-center justify-center mb-4 group-hover:bg-[#FF6B6B]/20 transition-colors">
              <Clock size={24} className="text-[#FF6B6B]" />
            </div>
            <h3 className="text-lg font-semibold text-[#0D0D0D] dark:text-white mb-2">
              Start Pomodoro
            </h3>
            <p className="text-sm text-[#6F6E6B] dark:text-[#B0B0B0]">
              Focus with timed study sessions
            </p>
          </a>

          <a
            href="/chat"
            className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040] hover:border-[#8B70F6] dark:hover:border-[#8B70F6] transition-colors group"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#4ECDC4]/10 flex items-center justify-center mb-4 group-hover:bg-[#4ECDC4]/20 transition-colors">
              <Target size={24} className="text-[#4ECDC4]" />
            </div>
            <h3 className="text-lg font-semibold text-[#0D0D0D] dark:text-white mb-2">
              AI Study Assistant
            </h3>
            <p className="text-sm text-[#6F6E6B] dark:text-[#B0B0B0]">
              Get help with your studies
            </p>
          </a>
        </div>
      </div>
    </DashboardLayout>
  );
}
