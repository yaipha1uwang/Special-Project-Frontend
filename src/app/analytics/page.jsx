"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  TrendingUp,
  Target,
  Award,
  Flame,
  Calendar,
  Clock,
  BarChart3,
  PieChart as PieChartIcon,
} from "lucide-react";
import { toast } from "sonner";

export default function AnalyticsPage() {
  // Fetch analytics data
  const {
    data: analyticsData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["analytics"],
    queryFn: async () => {
      const response = await fetch("/api/analytics");
      if (!response.ok) throw new Error("Failed to fetch analytics");
      return response.json();
    },
  });

  useEffect(() => {
    if (error) {
      toast.error("Failed to load analytics data");
    }
  }, [error]);

  const taskStats = analyticsData?.taskStats;
  const studyHoursBySubject = analyticsData?.studyHoursBySubject || [];
  const weeklyActivity = analyticsData?.weeklyActivity || [];
  const monthlyActivity = analyticsData?.monthlyActivity || [];
  const studyStreak = analyticsData?.studyStreak || { current: 0, longest: 0 };
  const totalStudyTime = analyticsData?.totalStudyTime?.total_minutes || 0;

  // Process data for charts
  const weeklyChartData = processWeeklyData(weeklyActivity);
  const completionChartData = processCompletionData(taskStats);
  const subjectChartData = processSubjectData(studyHoursBySubject);
  const heatmapData = processHeatmapData(monthlyActivity);

  const hasData = totalStudyTime > 0 || (taskStats?.total_tasks || 0) > 0;

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-[#0D0D0D] dark:text-white mb-2 font-libre-caslon">
            Analytics
          </h1>
          <p className="text-[#6F6E6B] dark:text-[#B0B0B0]">
            Track your study progress and productivity insights
          </p>
        </div>

        {isLoading ? (
          <LoadingSkeleton />
        ) : !hasData ? (
          <EmptyState />
        ) : (
          <>
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                icon={<Clock size={24} />}
                label="Total Study Time"
                value={formatMinutes(totalStudyTime)}
                color="#8B70F6"
              />
              <StatCard
                icon={<Target size={24} />}
                label="Tasks Completed"
                value={`${taskStats?.completed_tasks || 0}/${taskStats?.total_tasks || 0}`}
                color="#4ECDC4"
              />
              <StatCard
                icon={<Flame size={24} />}
                label="Current Streak"
                value={`${studyStreak.current} days`}
                color="#FF6B6B"
              />
              <StatCard
                icon={<Award size={24} />}
                label="Longest Streak"
                value={`${studyStreak.longest} days`}
                color="#FFA07A"
              />
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Weekly Study Hours */}
              <ChartCard
                title="Weekly Study Hours"
                icon={<BarChart3 size={20} />}
                description="Last 7 days of study activity"
              >
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={weeklyChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" />
                    <XAxis
                      dataKey="day"
                      stroke="#6F6E6B"
                      style={{ fontSize: "12px" }}
                    />
                    <YAxis
                      stroke="#6F6E6B"
                      style={{ fontSize: "12px" }}
                      label={{
                        value: "Hours",
                        angle: -90,
                        position: "insideLeft",
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid #E0E0E0",
                        borderRadius: "12px",
                        fontSize: "14px",
                      }}
                      formatter={(value) => [
                        `${value.toFixed(1)} hours`,
                        "Study Time",
                      ]}
                    />
                    <Bar
                      dataKey="hours"
                      fill="#8B70F6"
                      radius={[8, 8, 0, 0]}
                      animationDuration={1000}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              {/* Completion Rate */}
              <ChartCard
                title="Task Completion Rate"
                icon={<PieChartIcon size={20} />}
                description="Task status distribution"
              >
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={completionChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={renderCustomLabel}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      animationDuration={1000}
                    >
                      {completionChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid #E0E0E0",
                        borderRadius: "12px",
                        fontSize: "14px",
                      }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      formatter={(value) => (
                        <span style={{ fontSize: "14px" }}>{value}</span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </ChartCard>

              {/* Subject Distribution */}
              <ChartCard
                title="Study Time by Subject"
                icon={<BarChart3 size={20} />}
                description="Hours distributed across subjects"
              >
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={subjectChartData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" />
                    <XAxis
                      type="number"
                      stroke="#6F6E6B"
                      style={{ fontSize: "12px" }}
                    />
                    <YAxis
                      dataKey="name"
                      type="category"
                      stroke="#6F6E6B"
                      style={{ fontSize: "12px" }}
                      width={100}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid #E0E0E0",
                        borderRadius: "12px",
                        fontSize: "14px",
                      }}
                      formatter={(value) => [
                        `${value.toFixed(1)} hours`,
                        "Study Time",
                      ]}
                    />
                    <Bar
                      dataKey="hours"
                      radius={[0, 8, 8, 0]}
                      animationDuration={1000}
                    >
                      {subjectChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              {/* Study Streak */}
              <ChartCard
                title="Study Streak Tracker"
                icon={<Flame size={20} />}
                description="Your consistency journey"
              >
                <div className="flex items-center justify-center h-[300px]">
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-8 mb-8">
                      {/* Current Streak */}
                      <div className="text-center">
                        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-[#8B70F6] to-[#6B50D6] flex items-center justify-center mb-4 shadow-lg">
                          <div>
                            <div className="text-4xl font-bold text-white">
                              {studyStreak.current}
                            </div>
                            <div className="text-xs text-white/80 uppercase tracking-wide">
                              days
                            </div>
                          </div>
                        </div>
                        <div className="font-medium text-[#0D0D0D] dark:text-white mb-1">
                          Current Streak
                        </div>
                        <div className="flex items-center justify-center gap-1 text-[#8B70F6]">
                          <Flame size={16} />
                          <span className="text-sm">Keep it going!</span>
                        </div>
                      </div>

                      {/* Longest Streak */}
                      <div className="text-center">
                        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-[#FFA07A] to-[#FF8C5A] flex items-center justify-center mb-4 shadow-lg">
                          <div>
                            <div className="text-4xl font-bold text-white">
                              {studyStreak.longest}
                            </div>
                            <div className="text-xs text-white/80 uppercase tracking-wide">
                              days
                            </div>
                          </div>
                        </div>
                        <div className="font-medium text-[#0D0D0D] dark:text-white mb-1">
                          Longest Streak
                        </div>
                        <div className="flex items-center justify-center gap-1 text-[#FFA07A]">
                          <Award size={16} />
                          <span className="text-sm">Personal best</span>
                        </div>
                      </div>
                    </div>

                    {studyStreak.current === 0 && (
                      <div className="text-sm text-[#6F6E6B] dark:text-[#B0B0B0] max-w-md mx-auto">
                        Complete a study session today to start your streak!
                      </div>
                    )}
                  </div>
                </div>
              </ChartCard>
            </div>

            {/* Productivity Heatmap */}
            <ChartCard
              title="1-Year Activity Heatmap"
              icon={<Calendar size={20} />}
              description="Your daily study intensity over the past year"
            >
              <div className="py-6">
                <HeatmapCalendar data={heatmapData} />
              </div>
            </ChartCard>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040]">
      <div className="flex items-center gap-4">
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center"
          style={{ backgroundColor: `${color}15` }}
        >
          <div style={{ color }}>{icon}</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-[#0D0D0D] dark:text-white mb-1">
            {value}
          </div>
          <div className="text-sm text-[#6F6E6B] dark:text-[#B0B0B0]">
            {label}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChartCard({ title, icon, description, children }) {
  return (
    <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040]">
      <div className="flex items-center gap-3 mb-4">
        <div className="text-[#8B70F6]">{icon}</div>
        <div>
          <h3 className="text-lg font-bold text-[#0D0D0D] dark:text-white">
            {title}
          </h3>
          <p className="text-sm text-[#6F6E6B] dark:text-[#B0B0B0]">
            {description}
          </p>
        </div>
      </div>
      {children}
    </div>
  );
}

function HeatmapCalendar({ data }) {
  const getIntensityColor = (minutes) => {
    // GitHub-style contribution greens
    // Supporting dark mode with softer variables is ideal, but inline shades work:
    if (minutes === 0) return "var(--heatmap-bg, #ebedf0)"; // We will use inline tailwind classes for the empty blocks below instead for dark mode
    if (minutes < 30) return "#9be9a8";
    if (minutes < 60) return "#40c463";
    if (minutes < 120) return "#30a14e";
    return "#216e39";
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  // Calculate stats
  const totalActiveDays = data.filter((d) => !d.emptyPlaceholder && d.minutes > 0).length;

  let currentStreak = 0;
  let maxStreak = 0;
  data.forEach((d) => {
    if (!d.emptyPlaceholder) {
      if (d.minutes > 0) {
        currentStreak++;
        maxStreak = Math.max(maxStreak, currentStreak);
      } else {
        currentStreak = 0;
      }
    }
  });

  // Group data by chunks separated by month transitions
  const columns = [];
  let currentColumn = [];

  data.forEach((day, i) => {
    currentColumn.push(day);
    // Break column every 7 days (end of week)
    if (currentColumn.length === 7) {
      columns.push(currentColumn);
      currentColumn = [];
    }
  });
  if (currentColumn.length > 0) columns.push(currentColumn);

  // Group columns by month based on the majority of days in that column
  const monthGroups = [];
  let currentMonthGroup = { month: "", columns: [] };

  columns.forEach((col) => {
    // Find the first valid date in this column to determine its month
    const validDay = col.find(d => !d.emptyPlaceholder);
    if (!validDay) {
      currentMonthGroup.columns.push(col);
      return;
    }

    const dateStr = validDay.date;
    const month = new Date(dateStr).toLocaleString('en-US', { month: 'short' });

    if (currentMonthGroup.month !== month) {
      if (currentMonthGroup.columns.length > 0) {
        monthGroups.push(currentMonthGroup);
      }
      currentMonthGroup = { month, columns: [col] };
    } else {
      currentMonthGroup.columns.push(col);
    }
  });
  if (currentMonthGroup.columns.length > 0) monthGroups.push(currentMonthGroup);

  return (
    <div className="flex flex-col pb-6 w-full">
      {/* Top Stats Header */}
      <div className="flex justify-between items-center mb-6 px-8 text-sm text-[#6F6E6B] dark:text-[#B0B0B0]">
        <div className="text-[#0D0D0D] dark:text-white font-medium">
          {totalActiveDays} study {totalActiveDays === 1 ? 'day' : 'days'} in the past one year
        </div>
        <div className="flex gap-4">
          <span>Total active days: <strong className="text-[#0D0D0D] dark:text-white font-semibold">{totalActiveDays}</strong></span>
          <span>Max streak: <strong className="text-[#0D0D0D] dark:text-white font-semibold">{maxStreak}</strong></span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="flex gap-2 justify-center min-w-max px-8">
          {/* Heatmap Month Groups */}
          <div className="flex gap-3">
            {monthGroups.map((group, groupIdx) => (
              <div key={groupIdx} className="flex flex-col gap-2">
                <div className="flex gap-1">
                  {group.columns.map((col, colIdx) => (
                    <div key={colIdx} className="flex flex-col gap-1 mt-1">
                      {col.map((day, rowIndex) => {
                        if (day.emptyPlaceholder) {
                          return <div key={`empty-${rowIndex}`} className="w-3 h-3 rounded-[2px] bg-transparent pointer-events-none" />;
                        }

                        return (
                          <div key={rowIndex} className="group relative">
                            <div
                              className="w-3 h-3 rounded-[2px] transition-all cursor-pointer hover:ring-1 hover:ring-black dark:hover:ring-white dark:bg-[#262626]"
                              style={{
                                backgroundColor: day.minutes > 0 ? getIntensityColor(day.minutes) : undefined,
                              }}
                            >
                              <div className={`w-full h-full rounded-[2px] ${day.minutes === 0 ? "bg-[#ebedf0] dark:bg-[#2d333b]" : ""}`} />
                            </div>

                            {/* Tooltip */}
                            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-2 bg-[#0D0D0D] text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20 font-medium tracking-wide shadow-xl min-w-max">
                              <div className="text-white">{day.minutes === 0 ? "No study activity" : formatMinutes(day.minutes)}</div>
                              <div className="text-[#B0B0B0] text-center mt-1">{formatDate(day.date)}</div>
                              <div className="absolute bottom-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-[#0D0D0D]"></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
                {/* Month Label placed properly below each block */}
                {group.month && (
                  <div className="text-xs text-[#6F6E6B] dark:text-[#B0B0B0] text-center mt-1">
                    {group.month}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-end gap-2 mt-6 text-xs text-[#6F6E6B] dark:text-[#B0B0B0] px-8">
          <span>Less</span>
          <div className="flex gap-1">
            <div className="w-3 h-3 rounded-[2px] bg-[#ebedf0] dark:bg-[#2d333b]" title="0 minutes" />
            {[30, 60, 120, 180].map((minutes, index) => (
              <div
                key={index}
                className="w-3 h-3 rounded-[2px]"
                style={{ backgroundColor: getIntensityColor(minutes) }}
                title={`>= ${minutes} minutes`}
              />
            ))}
          </div>
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-8">
      {/* Stats Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040]"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl"></div>
              <div className="flex-1">
                <div className="h-6 bg-[#F5F4F0] dark:bg-[#262626] rounded-xl w-20 mb-2"></div>
                <div className="h-4 bg-[#F5F4F0] dark:bg-[#262626] rounded-xl w-24"></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040]"
          >
            <div className="h-6 bg-[#F5F4F0] dark:bg-[#262626] rounded-xl w-48 mb-2"></div>
            <div className="h-4 bg-[#F5F4F0] dark:bg-[#262626] rounded-xl w-64 mb-6"></div>
            <div className="h-64 bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl"></div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-20">
      <div className="w-24 h-24 bg-[#8B70F6]/10 rounded-full flex items-center justify-center mx-auto mb-6">
        <TrendingUp size={48} className="text-[#8B70F6]" />
      </div>
      <h3 className="text-2xl font-bold text-[#0D0D0D] dark:text-white mb-2">
        No analytics data yet
      </h3>
      <p className="text-[#6F6E6B] dark:text-[#B0B0B0] mb-8 max-w-md mx-auto">
        Start completing study sessions and tasks to see your productivity
        insights and progress tracking.
      </p>
    </div>
  );
}

// Helper Functions
function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours === 0) {
    return `${mins}m`;
  } else if (mins === 0) {
    return `${hours}h`;
  } else {
    return `${hours}h ${mins}m`;
  }
}

function processWeeklyData(weeklyActivity) {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const today = new Date();
  const last7Days = [];

  // Generate last 7 days
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);

    const dateStr = date.toISOString().split("T")[0];
    const activityData = weeklyActivity.find((a) => {
      const activityDate = new Date(a.date);
      return activityDate.toISOString().split("T")[0] === dateStr;
    });

    last7Days.push({
      day: days[date.getDay()],
      date: dateStr,
      hours: activityData ? Number(activityData.total_minutes) / 60 : 0,
    });
  }

  return last7Days;
}

function processCompletionData(taskStats) {
  if (!taskStats) return [];

  const completedCount = Number(taskStats.completed_tasks) || 0;
  const pendingCount =
    (Number(taskStats.todo_tasks) || 0) +
    (Number(taskStats.in_progress_tasks) || 0);
  const overdueCount = Number(taskStats.overdue_tasks) || 0;

  const data = [];

  if (completedCount > 0) {
    data.push({ name: "Completed", value: completedCount, color: "#4ECDC4" });
  }
  if (pendingCount > 0) {
    data.push({ name: "Pending", value: pendingCount, color: "#8B70F6" });
  }
  if (overdueCount > 0) {
    data.push({ name: "Overdue", value: overdueCount, color: "#FF6B6B" });
  }

  return data.length > 0
    ? data
    : [{ name: "No tasks", value: 1, color: "#E0E0E0" }];
}

function processSubjectData(studyHoursBySubject) {
  return studyHoursBySubject
    .filter((subject) => Number(subject.total_minutes) > 0)
    .slice(0, 6)
    .map((subject) => ({
      name: subject.subject_name,
      hours: Number(subject.total_minutes) / 60,
      color: subject.subject_color || "#8B70F6",
    }));
}

function processHeatmapData(monthlyActivity) {
  const chartDays = [];
  const today = new Date();

  // Look back exactly 1 year
  const startDate = new Date(today);
  startDate.setFullYear(today.getFullYear() - 1);
  startDate.setHours(0, 0, 0, 0);

  // Calculate difference to dynamically handle leap years (365 or 366 days)
  const timeDiff = today.getTime() - startDate.getTime();
  const daysDiff = Math.floor(timeDiff / (1000 * 3600 * 24));

  // We want our grid to always start on a Sunday to keep rows perfectly aligned to weekdays.
  // If startDate is a Tuesday (getDay() === 2), we need to insert 2 empty placeholder blocks before it.
  const startDayOfWeek = startDate.getDay();
  for (let i = 0; i < startDayOfWeek; i++) {
    chartDays.push({ emptyPlaceholder: true });
  }

  // Populate the days (including today)
  for (let i = daysDiff; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);

    // Use local timezone formatting (sv-SE yields YYYY-MM-DD reliably without UTC shift)
    const dateStr = date.toLocaleDateString("sv-SE");
    const activityData = monthlyActivity.find((a) => {
      const activityDate = new Date(a.date);
      // Ensure the activity date strings also align locally
      return activityDate.toLocaleDateString("sv-SE") === dateStr;
    });

    chartDays.push({
      date: dateStr,
      minutes: activityData ? Number(activityData.total_minutes) : 0,
    });
  }

  return chartDays;
}

function renderCustomLabel({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
}) {
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  if (percent < 0.05) return null;

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor={x > cx ? "start" : "end"}
      dominantBaseline="central"
      className="font-bold text-sm"
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
}
