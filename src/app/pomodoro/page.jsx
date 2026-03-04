"use client";

import { useState, useEffect, useRef } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Play,
  Pause,
  RotateCcw,
  Clock,
  TrendingUp,
  Award,
  Coffee,
  Brain,
  CheckCircle,
  BarChart3,
  Settings,
}
  from "lucide-react";
import { toast } from "sonner";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const TIMER_MODES = {
  FOCUS: { name: "Focus", color: "#8B70F6", icon: Brain },
  SHORT_BREAK: {
    name: "Short Break",
    color: "#4ECDC4",
    icon: Coffee,
  },
  LONG_BREAK: {
    name: "Long Break",
    color: "#FFA07A",
    icon: Award,
  },
};

// A short upward "tic tic" for starting
const DEFAULT_START_AUDIO = "tic-tac.mp3";

// A double descending "ding-dong" for endings
const DEFAULT_END_AUDIO = "ding dong.mp3";

export default function PomodoroPage() {
  const queryClient = useQueryClient();

  // Timer settings
  const [timerSettings, setTimerSettings] = useState({
    focusDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15,
    soundTone: "default",
    customSoundData: null,
  });

  const [showSettings, setShowSettings] = useState(false);
  const [tempSettings, setTempSettings] = useState(timerSettings);

  const activeDurations = {
    FOCUS: timerSettings.focusDuration * 60,
    SHORT_BREAK: timerSettings.shortBreakDuration * 60,
    LONG_BREAK: timerSettings.longBreakDuration * 60,
  };

  // Timer state
  const [mode, setMode] = useState("FOCUS");
  const [timeLeft, setTimeLeft] = useState(activeDurations.FOCUS);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const intervalRef = useRef(null);
  const startAudioRef = useRef(null);
  const endAudioRef = useRef(null);
  const notificationPermission = useRef(false);

  // Fetch daily summary
  const { data: dailyData } = useQuery({
    queryKey: ["pomodoro-daily"],
    queryFn: async () => {
      const tzOffset = new Date().getTimezoneOffset();
      const response = await fetch(`/api/pomodoro?summary=daily&tz=${tzOffset}`);
      if (!response.ok) throw new Error("Failed to fetch daily stats");
      return response.json();
    },
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Fetch weekly summary
  const { data: weeklyData } = useQuery({
    queryKey: ["pomodoro-weekly"],
    queryFn: async () => {
      const tzOffset = new Date().getTimezoneOffset();
      const response = await fetch(`/api/pomodoro?summary=weekly&tz=${tzOffset}`);
      if (!response.ok) throw new Error("Failed to fetch weekly stats");
      return response.json();
    },
  });

  // Create session mutation
  const createSession = useMutation({
    mutationFn: async (data) => {
      const response = await fetch("/api/pomodoro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create session");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["pomodoro-daily"]);
      queryClient.invalidateQueries(["pomodoro-weekly"]);
    },
  });

  // Update session mutation
  const updateSession = useMutation({
    mutationFn: async ({ id, completed }) => {
      const response = await fetch("/api/pomodoro", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, completed }),
      });
      if (!response.ok) throw new Error("Failed to update session");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["pomodoro-daily"]);
      queryClient.invalidateQueries(["pomodoro-weekly"]);
    },
  });

  // Request notification permission
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "granted") {
        notificationPermission.current = true;
      } else if (Notification.permission !== "denied") {
        Notification.requestPermission().then((permission) => {
          notificationPermission.current = permission === "granted";
        });
      }
    }
  }, []);

  // Load state from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("pomodoro-state");
      if (saved) {
        try {
          const { savedMode, savedTimeLeft, savedSessionId, savedSettings } =
            JSON.parse(saved);
          if (savedSettings) {
            setTimerSettings(savedSettings);
          }
          if (savedMode) setMode(savedMode);
          if (savedTimeLeft) setTimeLeft(savedTimeLeft);
          if (savedSessionId) setSessionId(savedSessionId);
        } catch (e) {
          console.error("Failed to load saved state:", e);
        }
      }
    }
  }, []);

  // Save state to localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(
        "pomodoro-state",
        JSON.stringify({
          savedMode: mode,
          savedTimeLeft: timeLeft,
          savedSessionId: sessionId,
          savedSettings: timerSettings,
        }),
      );
    }
  }, [mode, timeLeft, sessionId, timerSettings]);

  // Timer countdown
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft]);

  const handleTimerComplete = () => {
    setIsRunning(false);

    // Play end sound notification for 2 seconds
    if (endAudioRef.current) {
      endAudioRef.current.currentTime = 0;
      endAudioRef.current
        .play()
        .then(() => {
          setTimeout(() => {
            if (endAudioRef.current) {
              endAudioRef.current.pause();
              endAudioRef.current.currentTime = 0;
            }
          }, 2000);
        })
        .catch((e) => console.error("Audio play failed:", e));
    }

    // Show browser notification
    if (notificationPermission.current) {
      new Notification("Pomodoro Timer", {
        body:
          mode === "FOCUS"
            ? "🎉 Focus session completed! Time for a break."
            : "✅ Break completed! Ready for another focus session?",
        icon: "/icon.png",
      });
    }

    // Handle session completion
    if (mode === "FOCUS") {
      // Save completed session to database
      if (sessionId) {
        updateSession.mutate({ id: sessionId, completed: true });
      } else {
        createSession.mutate({
          duration_minutes: activeDurations.FOCUS / 60,
          completed: true,
        });
      }

      const newCount = completedSessions + 1;
      setCompletedSessions(newCount);
      setSessionId(null);

      // Auto-switch based on Pomodoro cycle (4 sessions = Long Break)
      if (newCount % 4 === 0) {
        toast.success("🎉 4 Focus sessions completed!", {
          id: "pomodoro-toast",
          description: "Great job! Time for a deeply deserved long break.",
        });
        switchMode("LONG_BREAK");
      } else {
        toast.success("🎉 Focus session completed!", {
          id: "pomodoro-toast",
          description: "Time for a short break.",
        });
        switchMode("SHORT_BREAK");
      }
    } else {
      // Break completed - switch back to focus
      toast.success("✅ Break completed!", {
        id: "pomodoro-toast",
        description: "Ready for another focus session?",
      });
      switchMode("FOCUS");
    }
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setTimeLeft(activeDurations[newMode]);
    setIsRunning(false);
    setSessionId(null);
  };

  const handleStart = async () => {
    // Play start audio for 2 seconds to indicate start
    if (startAudioRef.current) {
      startAudioRef.current.currentTime = 0;
      startAudioRef.current.play().then(() => {
        setTimeout(() => {
          if (startAudioRef.current) {
            startAudioRef.current.pause();
            startAudioRef.current.currentTime = 0;
          }
        }, 2000);
      }).catch(e => console.warn("Audio play failed:", e));
    }

    // Create a new session in the database when starting a focus session
    if (mode === "FOCUS" && !sessionId) {
      try {
        const result = await createSession.mutateAsync({
          duration_minutes: activeDurations.FOCUS / 60,
          completed: false,
        });
        setSessionId(result.session.id);
      } catch (error) {
        console.warn("Could not save session to database, running locally only", error);
        // We do not stop the timer from running if the DB save fails
      }
    }

    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    if (isRunning || timeLeft < activeDurations[mode]) {
      setShowResetConfirm(true);
    } else {
      performReset();
    }
  };

  const performReset = () => {
    setIsRunning(false);
    setTimeLeft(activeDurations[mode]);
    setSessionId(null);
    setShowResetConfirm(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const progress =
    ((activeDurations[mode] - timeLeft) / activeDurations[mode]) *
    100;

  // Fetch basic user profile for daily_study_hours to scale productivity accurately
  const { data: profileData } = useQuery({
    queryKey: ["user-profile-stats-config"],
    queryFn: async () => {
      const response = await fetch("/api/profile");
      if (!response.ok) return null;
      return response.json();
    },
  });

  const targetStudyMinutes = (profileData?.profile?.daily_study_hours || 4) * 60;

  const weeklyChartData = processWeeklyData(weeklyData?.weeklyStats || []);
  const productivityScore = calculateProductivityScore(
    dailyData?.sessions_completed || 0,
    dailyData?.total_focus_minutes || 0,
    targetStudyMinutes
  );

  const currentMode = TIMER_MODES[mode];
  const ModeIcon = currentMode.icon;

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div className="w-12"></div> {/* Spacer for centering */}
          <div className="text-center">
            <h1 className="text-4xl font-bold text-[#0D0D0D] dark:text-white mb-2 font-libre-caslon">
              Pomodoro Timer
            </h1>
            <p className="text-[#6F6E6B] dark:text-[#B0B0B0]">
              Stay focused with the proven Pomodoro technique
            </p>
          </div>
          <button
            onClick={() => { setTempSettings(timerSettings); setShowSettings(true); }}
            className="w-12 h-12 flex items-center justify-center bg-white dark:bg-[#1E1E1E] rounded-full border border-[#E0E0E0] dark:border-[#404040] hover:bg-[#F5F4F0] dark:hover:bg-[#262626] transition-all"
            title="Settings"
          >
            <Settings size={24} className="text-[#6F6E6B] dark:text-[#B0B0B0]" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Timer Section */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-8 border border-[#E0E0E0] dark:border-[#404040]">
              {/* Mode Selector */}
              <div className="flex gap-3 mb-8 justify-center">
                {Object.entries(TIMER_MODES).map(([key, modeData]) => {
                  const Icon = modeData.icon;
                  return (
                    <button
                      key={key}
                      onClick={() => !isRunning && switchMode(key)}
                      disabled={isRunning}
                      className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-medium transition-all ${mode === key
                        ? "text-white shadow-lg scale-105"
                        : "bg-[#F5F4F0] dark:bg-[#262626] text-[#6F6E6B] dark:text-[#B0B0B0] hover:bg-[#E0E0E0] dark:hover:bg-[#404040]"
                        } ${isRunning ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                      style={
                        mode === key ? { backgroundColor: modeData.color } : {}
                      }
                    >
                      <Icon size={18} />
                      <span className="text-sm">{modeData.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Circular Timer */}
              <div className="flex flex-col items-center justify-center mb-8">
                <div className="relative">
                  {/* SVG Circle Progress */}
                  <svg className="w-80 h-80 transform -rotate-90">
                    {/* Background circle */}
                    <circle
                      cx="160"
                      cy="160"
                      r="140"
                      stroke="#F5F4F0"
                      strokeWidth="12"
                      fill="none"
                      className="dark:stroke-[#262626]"
                    />
                    {/* Progress circle */}
                    <circle
                      cx="160"
                      cy="160"
                      r="140"
                      stroke={currentMode.color}
                      strokeWidth="12"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 140}`}
                      strokeDashoffset={`${2 * Math.PI * 140 * (1 - progress / 100)}`}
                      className="transition-all duration-1000"
                      style={{
                        filter: `drop-shadow(0 0 8px ${currentMode.color}40)`,
                      }}
                    />
                  </svg>

                  {/* Timer Display */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <ModeIcon
                      size={48}
                      style={{ color: currentMode.color }}
                      className="mb-4"
                    />
                    <div className="text-6xl font-bold text-[#0D0D0D] dark:text-white tabular-nums">
                      {formatTime(timeLeft)}
                    </div>
                    <div className="text-sm text-[#6F6E6B] dark:text-[#B0B0B0] mt-2">
                      {currentMode.name}
                    </div>
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="flex gap-4 justify-center">
                {!isRunning ? (
                  <button
                    onClick={handleStart}
                    className="flex items-center gap-3 px-8 py-4 rounded-2xl text-white font-medium shadow-lg hover:shadow-xl transition-all hover:scale-105"
                    style={{ backgroundColor: currentMode.color }}
                  >
                    <Play size={20} fill="white" />
                    <span>Start</span>
                  </button>
                ) : (
                  <button
                    onClick={handlePause}
                    className="flex items-center gap-3 px-8 py-4 bg-[#FF6B6B] text-white rounded-2xl font-medium shadow-lg hover:shadow-xl transition-all hover:scale-105"
                  >
                    <Pause size={20} fill="white" />
                    <span>Pause</span>
                  </button>
                )}

                <button
                  onClick={handleReset}
                  className="flex items-center gap-3 px-8 py-4 bg-[#F5F4F0] dark:bg-[#262626] text-[#6F6E6B] dark:text-[#B0B0B0] rounded-2xl font-medium hover:bg-[#E0E0E0] dark:hover:bg-[#404040] transition-all"
                >
                  <RotateCcw size={20} />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>

          {/* Stats Section */}
          <div className="space-y-6">
            {/* Today's Summary */}
            <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040]">
              <div className="flex items-center gap-2 mb-4">
                <Clock size={20} className="text-[#8B70F6]" />
                <h3 className="text-lg font-bold text-[#0D0D0D] dark:text-white">
                  Today's Summary
                </h3>
              </div>

              <div className="space-y-4">
                {/* Sessions Completed */}
                <div className="flex items-center justify-between p-4 bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#8B70F6]/10 flex items-center justify-center">
                      <CheckCircle size={20} className="text-[#8B70F6]" />
                    </div>
                    <span className="text-sm text-[#6F6E6B] dark:text-[#B0B0B0]">
                      Sessions
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-[#0D0D0D] dark:text-white">
                    {dailyData?.sessions_completed || 0}
                  </div>
                </div>

                {/* Total Focus Time */}
                <div className="flex items-center justify-between p-4 bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#4ECDC4]/10 flex items-center justify-center">
                      <Brain size={20} className="text-[#4ECDC4]" />
                    </div>
                    <span className="text-sm text-[#6F6E6B] dark:text-[#B0B0B0]">
                      Focus Time
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-[#0D0D0D] dark:text-white">
                    {Math.floor((dailyData?.total_focus_minutes || 0) / 60)}h{" "}
                    {(dailyData?.total_focus_minutes || 0) % 60}m
                  </div>
                </div>

                {/* Productivity Score */}
                <div className="flex items-center justify-between p-4 bg-gradient-to-br from-[#8B70F6] to-[#6B50D6] rounded-2xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                      <TrendingUp size={20} className="text-white" />
                    </div>
                    <span className="text-sm text-white/90">Productivity</span>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {productivityScore}%
                  </div>
                </div>
              </div>
            </div>

            {/* Weekly Chart */}
            <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040]">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 size={20} className="text-[#8B70F6]" />
                <h3 className="text-lg font-bold text-[#0D0D0D] dark:text-white">
                  Weekly Focus
                </h3>
              </div>

              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={weeklyChartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#E0E0E0"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="day"
                    stroke="#6F6E6B"
                    style={{ fontSize: "12px" }}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#6F6E6B"
                    style={{ fontSize: "12px" }}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                    domain={[0, dataMax => Math.max(dataMax, 20)]}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #E0E0E0",
                      borderRadius: "12px",
                      fontSize: "14px",
                    }}
                    formatter={(value) => [`${value} ${value === 1 ? 'session' : 'sessions'}`, "Completed"]}
                  />
                  <Bar
                    dataKey="sessions"
                    fill="#8B70F6"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Hidden audio for notification sound */}
        <audio
          ref={startAudioRef}
          src={timerSettings.soundTone === 'custom' && timerSettings.customStartAudioUrl ? timerSettings.customStartAudioUrl : DEFAULT_START_AUDIO}
        />
        <audio
          ref={endAudioRef}
          src={timerSettings.soundTone === 'custom' && timerSettings.customEndAudioUrl ? timerSettings.customEndAudioUrl : DEFAULT_END_AUDIO}
        />
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-8 max-w-md w-full border border-[#E0E0E0] dark:border-[#404040]">
            <h3 className="text-2xl font-bold text-[#0D0D0D] dark:text-white mb-6">
              Timer Settings
            </h3>

            <div className="space-y-4 mb-8">
              <div>
                <label className="block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-1">Focus Duration (minutes)</label>
                <input type="number" min="1" max="120" value={tempSettings.focusDuration} onChange={(e) => setTempSettings({ ...tempSettings, focusDuration: Number(e.target.value) || 1 })} className="w-full p-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white outline-none focus:ring-2 focus:ring-[#8B70F6]/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-1">Short Break (minutes)</label>
                <input type="number" min="1" max="60" value={tempSettings.shortBreakDuration} onChange={(e) => setTempSettings({ ...tempSettings, shortBreakDuration: Number(e.target.value) || 1 })} className="w-full p-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white outline-none focus:ring-2 focus:ring-[#8B70F6]/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-1">Long Break (minutes)</label>
                <input type="number" min="1" max="60" value={tempSettings.longBreakDuration} onChange={(e) => setTempSettings({ ...tempSettings, longBreakDuration: Number(e.target.value) || 1 })} className="w-full p-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white outline-none focus:ring-2 focus:ring-[#8B70F6]/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-1">Notification Sound</label>
                <select value={tempSettings.soundTone} onChange={(e) => setTempSettings({ ...tempSettings, soundTone: e.target.value })} className="w-full p-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white mb-2 outline-none focus:ring-2 focus:ring-[#8B70F6]/50">
                  <option value="default">Default</option>
                  <option value="custom">Custom</option>
                </select>
                {tempSettings.soundTone === 'custom' && (
                  <div className="space-y-3 mt-3 border-t border-[#E0E0E0] dark:border-[#404040] pt-3">
                    <div>
                      <label className="block text-xs font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-1">Start Session Sound (MP3 URL)</label>
                      <input
                        type="url"
                        placeholder="https://example.com/start-sound.mp3"
                        value={tempSettings.customStartAudioUrl || ""}
                        onChange={(e) => setTempSettings({ ...tempSettings, customStartAudioUrl: e.target.value })}
                        className="w-full p-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white outline-none focus:ring-2 focus:ring-[#8B70F6]/50 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-1">End Session Sound (MP3 URL)</label>
                      <input
                        type="url"
                        placeholder="https://example.com/end-sound.mp3"
                        value={tempSettings.customEndAudioUrl || ""}
                        onChange={(e) => setTempSettings({ ...tempSettings, customEndAudioUrl: e.target.value })}
                        className="w-full p-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white outline-none focus:ring-2 focus:ring-[#8B70F6]/50 text-sm"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => {
                  setTimerSettings(tempSettings);
                  setTimeLeft(mode === "FOCUS" ? tempSettings.focusDuration * 60 : mode === "SHORT_BREAK" ? tempSettings.shortBreakDuration * 60 : tempSettings.longBreakDuration * 60);
                  setIsRunning(false);
                  setShowSettings(false);
                  toast.success("Settings saved successfully!");
                }}
                className="flex-1 px-6 py-3 bg-[#8B70F6] hover:bg-[#7A5CE6] text-white rounded-2xl font-medium transition-all"
              >
                Save Changes
              </button>
              <button
                onClick={() => setShowSettings(false)}
                className="flex-1 px-6 py-3 bg-[#F5F4F0] dark:bg-[#262626] text-[#6F6E6B] dark:text-[#B0B0B0] rounded-2xl font-medium hover:bg-[#E0E0E0] dark:hover:bg-[#404040] transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-8 max-w-md w-full border border-[#E0E0E0] dark:border-[#404040]">
            <h3 className="text-2xl font-bold text-[#0D0D0D] dark:text-white mb-4">
              Reset Timer?
            </h3>
            <p className="text-[#6F6E6B] dark:text-[#B0B0B0] mb-6">
              Are you sure you want to reset the timer? Your current progress
              will be lost.
            </p>
            <div className="flex gap-4">
              <button
                onClick={performReset}
                className="flex-1 px-6 py-3 bg-[#FF6B6B] text-white rounded-2xl font-medium hover:bg-[#FF5252] transition-all"
              >
                Yes, Reset
              </button>
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 px-6 py-3 bg-[#F5F4F0] dark:bg-[#262626] text-[#6F6E6B] dark:text-[#B0B0B0] rounded-2xl font-medium hover:bg-[#E0E0E0] dark:hover:bg-[#404040] transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

// Helper Functions
function processWeeklyData(weeklyStats) {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const today = new Date();
  const last7Days = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);

    // Format as YYYY-MM-DD using local time
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;

    const statsData = weeklyStats.find((s) => {
      // s.date from the DB is already 'YYYY-MM-DD' format if cast as ::date (or 'YYYY-MM-DDT00:00:00.000Z' sometimes depending on the neon driver). 
      // We safely grab just the date part.
      const dbDateStr = typeof s.date === 'string' ? s.date.split('T')[0] : new Date(s.date).toISOString().split('T')[0];
      return dbDateStr === dateStr;
    });

    last7Days.push({
      day: days[date.getDay()],
      date: dateStr,
      sessions: statsData ? Number(statsData.sessions) : 0,
    });
  }

  return last7Days;
}

function calculateProductivityScore(sessions, minutes, targetFocusMinutes = 240) {
  // Use the target focus minutes (e.g. from studyHours setting). Default 4 hours
  // Estimate optimal sessions by assuming an average session is ~25 mins
  const targetSessions = Math.max(1, Math.round(targetFocusMinutes / 25));

  const sessionScore = Math.min((sessions / targetSessions) * 50, 50);
  const minuteScore = Math.min((minutes / targetFocusMinutes) * 50, 50);
  return Math.round(sessionScore + minuteScore);
}
