"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  User,
  Clock,
  Bell,
  Palette,
  Shield,
  LogOut,
  Trash2,
  Save,
  AlertTriangle,
  Loader2,
  Sun,
  Moon,
  Monitor,
} from "lucide-react";
import { toast } from "sonner";

const urlB64ToUint8Array = (base64String) => {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/\-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

export default function SettingsPage() {
  const queryClient = useQueryClient();

  // Fetch profile data
  const { data, isLoading, error } = useQuery({
    queryKey: ["user-profile"],
    queryFn: async () => {
      const response = await fetch("/api/profile");
      if (!response.ok) {
        if (response.status === 401) {
          if (typeof window !== "undefined") {
            window.location.href = "/account/signin";
          }
          throw new Error("Unauthorized");
        }
        throw new Error("Failed to fetch profile");
      }
      return response.json();
    },
  });

  // Profile Settings State
  const [profileName, setProfileName] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);

  // Study Preferences State
  const [studyHours, setStudyHours] = useState(2);
  const [preferredTime, setPreferredTime] = useState("morning");
  const [weakSubjects, setWeakSubjects] = useState([]);
  const [enableSpacedRepetition, setEnableSpacedRepetition] = useState(true);
  const [enableAiOptimization, setEnableAiOptimization] = useState(true);
  const [preferencesSaving, setPreferencesSaving] = useState(false);

  // Notification Settings State
  const [emailReminders, setEmailReminders] = useState(true);
  const [dailyReminder, setDailyReminder] = useState(true);
  const [examAlerts, setExamAlerts] = useState(true);
  const [notificationsSaving, setNotificationsSaving] = useState(false);

  // Theme State
  const [theme, setTheme] = useState("light");
  const [themeSaving, setThemeSaving] = useState(false);

  // Delete Account State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  // Change Password State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Load data into state when fetched
  useEffect(() => {
    if (data) {
      setProfileName(data.user?.name || "");
      setStudyHours(data.profile?.daily_study_hours || 2);
      setPreferredTime(data.profile?.preferred_study_time || "morning");
      setWeakSubjects(data.profile?.weak_subjects || []);
      setEnableSpacedRepetition(data.profile?.enable_spaced_repetition ?? true);
      setEnableAiOptimization(data.profile?.enable_ai_optimization ?? true);

      const notifPrefs = data.profile?.notification_preferences || {};
      setEmailReminders(notifPrefs.email_reminders ?? true);
      setDailyReminder(notifPrefs.daily_study_reminder ?? true);
      setExamAlerts(notifPrefs.exam_reminder_alerts ?? true);

      const savedTheme = data.profile?.theme_preference || "light";
      setTheme(savedTheme);
      applyTheme(savedTheme);
    }
  }, [data]);

  // Apply theme to document
  const applyTheme = (newTheme) => {
    if (typeof window === "undefined") return;

    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else if (newTheme === "light") {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    } else if (newTheme === "system") {
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      if (prefersDark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      localStorage.setItem("theme", "system");
    }

    // Dispatch event so layout catches it immediately
    window.dispatchEvent(new Event('themeChange'));
  };

  // Save Profile (name only)
  const handleSaveProfile = async () => {
    if (!profileName.trim()) {
      toast.error("Name cannot be empty");
      return;
    }

    setProfileSaving(true);
    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: profileName }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to update profile");
      }

      queryClient.invalidateQueries(["user-profile"]);
      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error("Profile update error:", error);
      toast.error(error.message || "Failed to update profile");
    } finally {
      setProfileSaving(false);
    }
  };

  // Save Study Preferences
  const handleSavePreferences = async () => {
    if (studyHours < 1 || studyHours > 12) {
      toast.error("Daily study hours must be between 1 and 12");
      return;
    }

    setPreferencesSaving(true);
    try {
      const response = await fetch("/api/profile/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          daily_study_hours: studyHours,
          preferred_study_time: preferredTime,
          weak_subjects: weakSubjects,
          enable_spaced_repetition: enableSpacedRepetition,
          enable_ai_optimization: enableAiOptimization,
          updated_at: data?.profile?.updated_at,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          toast.error("Settings were updated in another tab. Please refresh.");
          queryClient.invalidateQueries(["user-profile"]);
          return;
        }
        throw new Error(result.error || "Failed to update preferences");
      }

      queryClient.invalidateQueries(["user-profile"]);
      toast.success("Study preferences saved!");
    } catch (error) {
      console.error("Preferences update error:", error);
      toast.error(error.message || "Failed to update preferences");
    } finally {
      setPreferencesSaving(false);
    }
  };

  // Save Notification Settings
  const handleSaveNotifications = async () => {
    setNotificationsSaving(true);
    try {
      const response = await fetch("/api/profile/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notification_preferences: {
            email_reminders: emailReminders,
            daily_study_reminder: dailyReminder,
            exam_reminder_alerts: examAlerts,
          },
          updated_at: data?.profile?.updated_at,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to update notifications");
      }

      queryClient.invalidateQueries(["user-profile"]);
      toast.success("Notification settings saved!");

      // If opting in to push notifications, request browser permissions and link worker
      if ((dailyReminder || examAlerts) && "serviceWorker" in navigator && "PushManager" in window) {
        try {
          const permission = await Notification.requestPermission();
          if (permission === "granted") {
            const registration = await navigator.serviceWorker.register("/service-worker.js");
            const subscription = await registration.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: urlB64ToUint8Array(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY),
            });

            // Persist the user's specific push manager endpoint configuration to the database
            await fetch("/api/notifications/subscribe", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(subscription),
            });
            toast.success("Push notifications enabled on this device!");
          } else {
            toast.error("Browser notification permission denied.");
            // Optionally, we could toggle them back off locally here 
          }
        } catch (pushErr) {
          console.error("Service Worker/Push subscription error:", pushErr);
          toast.error("Failed to enable browser push notifications.");
        }
      }

    } catch (error) {
      console.error("Notifications update error:", error);
      toast.error(error.message || "Failed to update notifications");
    } finally {
      setNotificationsSaving(false);
    }
  };

  // Save Theme
  const handleThemeChange = async (newTheme) => {
    setTheme(newTheme);
    applyTheme(newTheme);

    setThemeSaving(true);
    try {
      const response = await fetch("/api/profile/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme_preference: newTheme,
          updated_at: data?.profile?.updated_at,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to update theme");
      }

      queryClient.invalidateQueries(["user-profile"]);
      toast.success("Theme preference saved!");
    } catch (error) {
      console.error("Theme update error:", error);
      toast.error(error.message || "Failed to update theme");
    } finally {
      setThemeSaving(false);
    }
  };

  // Change Password
  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New password and confirm password do not match.");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters long.");
      return;
    }

    setPasswordSaving(true);
    try {
      const response = await fetch("/api/profile/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to change password.");
      }

      toast.success("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error("Change password error:", error);
      toast.error(error.message || "Failed to change password.");
    } finally {
      setPasswordSaving(false);
    }
  };

  // Delete Account
  const handleDeleteAccount = async () => {
    if (deleteConfirmation !== "DELETE") {
      toast.error("Please type DELETE to confirm");
      return;
    }

    setIsDeleting(true);
    try {
      const response = await fetch("/api/profile", {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to delete account");
      }

      toast.success("Account deleted successfully");

      // Redirect to logout page
      setTimeout(() => {
        window.location.href = "/account/logout";
      }, 1000);
    } catch (error) {
      console.error("Account deletion error:", error);
      toast.error(error.message || "Failed to delete account");
      setIsDeleting(false);
    }
  };

  // Toggle weak subject
  const toggleWeakSubject = (subjectId) => {
    setWeakSubjects((prev) =>
      prev.includes(subjectId)
        ? prev.filter((id) => id !== subjectId)
        : [...prev, subjectId],
    );
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-[#8B70F6]" />
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto p-6">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-6">
            <p className="text-red-600 dark:text-red-400">
              Failed to load settings
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-[#0D0D0D] dark:text-white mb-2 font-libre-caslon">
            Settings
          </h1>
          <p className="text-[#6F6E6B] dark:text-[#B0B0B0]">
            Manage your account preferences and settings
          </p>
        </div>

        <div className="space-y-6">
          {/* SECTION 1: Profile Settings */}
          <div className="bg-white dark:bg-[#1E1E1E] rounded-2xl p-6 border border-[#E0E0E0] dark:border-[#404040]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#8B70F6]/10 flex items-center justify-center">
                <User size={20} className="text-[#8B70F6]" />
              </div>
              <h2 className="text-2xl font-bold text-[#0D0D0D] dark:text-white">
                Profile Settings
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-2">
                  Name
                </label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]"
                  placeholder="Enter your name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={data?.user?.email || ""}
                  disabled
                  className="w-full px-4 py-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-[#F5F4F0] dark:bg-[#1A1A1A] text-[#6F6E6B] dark:text-[#B0B0B0] cursor-not-allowed"
                />
                <p className="text-xs text-[#6F6E6B] dark:text-[#B0B0B0] mt-1">
                  Email is managed by your authentication provider
                </p>
              </div>

              <button
                onClick={handleSaveProfile}
                disabled={profileSaving}
                className="flex items-center gap-2 px-6 py-3 bg-[#8B70F6] text-white rounded-xl font-medium hover:bg-[#7B60E6] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {profileSaving ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    <span>Save Profile</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* SECTION 2: Study Preferences */}
          <div className="bg-white dark:bg-[#1E1E1E] rounded-2xl p-6 border border-[#E0E0E0] dark:border-[#404040]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#4ECDC4]/10 flex items-center justify-center">
                <Clock size={20} className="text-[#4ECDC4]" />
              </div>
              <h2 className="text-2xl font-bold text-[#0D0D0D] dark:text-white">
                Study Preferences
              </h2>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-2">
                  Daily Study Hours (1-12)
                </label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={studyHours}
                  onChange={(e) => setStudyHours(Number(e.target.value))}
                  className="w-full px-4 py-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-2">
                  Preferred Study Time
                </label>
                <select
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]"
                >
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                  <option value="night">Night</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-2">
                  Weak Subjects
                </label>
                {data?.subjects && data.subjects.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">
                    {data.subjects.map((subject) => (
                      <button
                        key={subject.id}
                        onClick={() => toggleWeakSubject(subject.id)}
                        className={`px-4 py-3 rounded-xl border text-left transition-all ${weakSubjects.includes(subject.id)
                          ? "bg-[#8B70F6] border-[#8B70F6] text-white"
                          : "bg-white dark:bg-[#262626] border-[#E0E0E0] dark:border-[#404040] text-[#0D0D0D] dark:text-white hover:border-[#8B70F6]"
                          }`}
                      >
                        {subject.name}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#6F6E6B] dark:text-[#B0B0B0]">
                    No subjects found. Create subjects first.
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableSpacedRepetition}
                    onChange={(e) =>
                      setEnableSpacedRepetition(e.target.checked)
                    }
                    className="w-5 h-5 rounded border-[#E0E0E0] dark:border-[#404040] text-[#8B70F6] focus:ring-[#8B70F6]"
                  />
                  <span className="text-sm font-medium text-[#0D0D0D] dark:text-white">
                    Enable Spaced Repetition
                  </span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableAiOptimization}
                    onChange={(e) => setEnableAiOptimization(e.target.checked)}
                    className="w-5 h-5 rounded border-[#E0E0E0] dark:border-[#404040] text-[#8B70F6] focus:ring-[#8B70F6]"
                  />
                  <span className="text-sm font-medium text-[#0D0D0D] dark:text-white">
                    Enable AI Schedule Optimization
                  </span>
                </label>
              </div>

              <button
                onClick={handleSavePreferences}
                disabled={preferencesSaving}
                className="flex items-center gap-2 px-6 py-3 bg-[#4ECDC4] text-white rounded-xl font-medium hover:bg-[#3EBCB4] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {preferencesSaving ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    <span>Save Preferences</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* SECTION 3: Notification Settings */}
          <div className="bg-white dark:bg-[#1E1E1E] rounded-2xl p-6 border border-[#E0E0E0] dark:border-[#404040]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#FFA07A]/10 flex items-center justify-center">
                <Bell size={20} className="text-[#FFA07A]" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-[#0D0D0D] dark:text-white">
                  Notification Settings
                </h2>
                <p className="text-xs text-[#6F6E6B] dark:text-[#B0B0B0] mt-1">
                  We'll use your browser's push notifications to deliver alerts directly to your device.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-sm font-medium text-[#0D0D0D] dark:text-white">
                  Email Reminders
                </span>
                <input
                  type="checkbox"
                  checked={emailReminders}
                  onChange={(e) => setEmailReminders(e.target.checked)}
                  className="w-5 h-5 rounded border-[#E0E0E0] dark:border-[#404040] text-[#8B70F6] focus:ring-[#8B70F6]"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-sm font-medium text-[#0D0D0D] dark:text-white">
                  Daily Study Reminder
                </span>
                <input
                  type="checkbox"
                  checked={dailyReminder}
                  onChange={(e) => setDailyReminder(e.target.checked)}
                  className="w-5 h-5 rounded border-[#E0E0E0] dark:border-[#404040] text-[#8B70F6] focus:ring-[#8B70F6]"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-sm font-medium text-[#0D0D0D] dark:text-white">
                  Exam Reminder Alerts
                </span>
                <input
                  type="checkbox"
                  checked={examAlerts}
                  onChange={(e) => setExamAlerts(e.target.checked)}
                  className="w-5 h-5 rounded border-[#E0E0E0] dark:border-[#404040] text-[#8B70F6] focus:ring-[#8B70F6]"
                />
              </label>

              <button
                onClick={handleSaveNotifications}
                disabled={notificationsSaving}
                className="flex items-center gap-2 px-6 py-3 bg-[#FFA07A] text-white rounded-xl font-medium hover:bg-[#FF9060] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {notificationsSaving ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* SECTION 4: Theme & Appearance */}
          <div className="bg-white dark:bg-[#1E1E1E] rounded-2xl p-6 border border-[#E0E0E0] dark:border-[#404040]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#FFD93D]/10 flex items-center justify-center">
                <Palette size={20} className="text-[#FFD93D]" />
              </div>
              <h2 className="text-2xl font-bold text-[#0D0D0D] dark:text-white">
                Theme & Appearance
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <button
                onClick={() => handleThemeChange("light")}
                disabled={themeSaving}
                className={`p-6 rounded-xl border-2 transition-all ${theme === "light"
                  ? "border-[#8B70F6] bg-[#8B70F6]/5"
                  : "border-[#E0E0E0] dark:border-[#404040] hover:border-[#8B70F6]"
                  }`}
              >
                <Sun
                  size={32}
                  className={`mx-auto mb-2 ${theme === "light" ? "text-[#8B70F6]" : "text-[#6F6E6B] dark:text-[#B0B0B0]"}`}
                />
                <p
                  className={`text-sm font-medium ${theme === "light" ? "text-[#8B70F6]" : "text-[#6F6E6B] dark:text-[#B0B0B0]"}`}
                >
                  Light
                </p>
              </button>

              <button
                onClick={() => handleThemeChange("dark")}
                disabled={themeSaving}
                className={`p-6 rounded-xl border-2 transition-all ${theme === "dark"
                  ? "border-[#8B70F6] bg-[#8B70F6]/5"
                  : "border-[#E0E0E0] dark:border-[#404040] hover:border-[#8B70F6]"
                  }`}
              >
                <Moon
                  size={32}
                  className={`mx-auto mb-2 ${theme === "dark" ? "text-[#8B70F6]" : "text-[#6F6E6B] dark:text-[#B0B0B0]"}`}
                />
                <p
                  className={`text-sm font-medium ${theme === "dark" ? "text-[#8B70F6]" : "text-[#6F6E6B] dark:text-[#B0B0B0]"}`}
                >
                  Dark
                </p>
              </button>

              <button
                onClick={() => handleThemeChange("system")}
                disabled={themeSaving}
                className={`p-6 rounded-xl border-2 transition-all ${theme === "system"
                  ? "border-[#8B70F6] bg-[#8B70F6]/5"
                  : "border-[#E0E0E0] dark:border-[#404040] hover:border-[#8B70F6]"
                  }`}
              >
                <Monitor
                  size={32}
                  className={`mx-auto mb-2 ${theme === "system" ? "text-[#8B70F6]" : "text-[#6F6E6B] dark:text-[#B0B0B0]"}`}
                />
                <p
                  className={`text-sm font-medium ${theme === "system" ? "text-[#8B70F6]" : "text-[#6F6E6B] dark:text-[#B0B0B0]"}`}
                >
                  System
                </p>
              </button>
            </div>
          </div>

          {/* SECTION 5: Account Management */}
          <div className="bg-white dark:bg-[#1E1E1E] rounded-2xl p-6 border border-[#E0E0E0] dark:border-[#404040]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#FF6B6B]/10 flex items-center justify-center">
                <Shield size={20} className="text-[#FF6B6B]" />
              </div>
              <h2 className="text-2xl font-bold text-[#0D0D0D] dark:text-white">
                Account Management
              </h2>
            </div>

            <div className="space-y-8">
              {/* Change Password Sub-section */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-[#0D0D0D] dark:text-white mb-2">Change Password</h3>
                <div>
                  <label className="block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-2">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6] pr-12"
                      placeholder="Enter current password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                      tabIndex={-1}
                    >
                      {showCurrentPassword ? (
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" /><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-2">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6] pr-12"
                        placeholder="Enter new password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                        tabIndex={-1}
                      >
                        {showNewPassword ? (
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" /><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                        )}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-2">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6] pr-12"
                        placeholder="Confirm new password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                        tabIndex={-1}
                      >
                        {showConfirmPassword ? (
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" /><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleChangePassword}
                  disabled={passwordSaving}
                  className="mt-2 flex items-center gap-2 px-6 py-3 bg-[#4ECDC4] text-white rounded-xl font-medium hover:bg-[#3EBCB4] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {passwordSaving ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      <span>Change Password</span>
                    </>
                  )}
                </button>
              </div>

              <hr className="border-[#E0E0E0] dark:border-[#404040]" />

              {/* Danger Zone */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-red-600 dark:text-red-400 mb-2">Danger Zone</h3>
                <div className="flex flex-col sm:flex-row gap-4">
                  <a
                    href="/account/logout"
                    className="flex-1 flex items-center justify-center gap-3 px-6 py-3 bg-[#F5F4F0] dark:bg-[#262626] text-[#6F6E6B] dark:text-[#B0B0B0] rounded-xl font-medium hover:bg-[#E0E0E0] dark:hover:bg-[#404040] transition-all"
                  >
                    <LogOut size={18} />
                    <span>Sign Out</span>
                  </a>

                  <button
                    onClick={() => setShowDeleteModal(true)}
                    className="flex-1 flex items-center justify-center gap-3 px-6 py-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl font-medium hover:bg-red-100 dark:hover:bg-red-900/30 transition-all"
                  >
                    <Trash2 size={18} />
                    <span>Delete Account</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Account Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-8 max-w-md w-full border border-[#E0E0E0] dark:border-[#404040]">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                <AlertTriangle
                  size={24}
                  className="text-red-600 dark:text-red-400"
                />
              </div>
              <h3 className="text-2xl font-bold text-[#0D0D0D] dark:text-white">
                Delete Account?
              </h3>
            </div>

            <p className="text-[#6F6E6B] dark:text-[#B0B0B0] mb-4">
              This action cannot be undone. Your account will be permanently
              deleted, and you will lose access to all your data.
            </p>

            <p className="text-sm font-medium text-[#0D0D0D] dark:text-white mb-2">
              Type{" "}
              <span className="text-red-600 dark:text-red-400 font-mono">
                DELETE
              </span>{" "}
              to confirm:
            </p>

            <input
              type="text"
              value={deleteConfirmation}
              onChange={(e) => setDeleteConfirmation(e.target.value)}
              placeholder="Type DELETE"
              className="w-full px-4 py-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 mb-6 font-mono"
            />

            <div className="flex gap-4">
              <button
                onClick={handleDeleteAccount}
                disabled={isDeleting || deleteConfirmation !== "DELETE"}
                className="flex-1 px-6 py-3 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Account</span>
                )}
              </button>
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteConfirmation("");
                }}
                disabled={isDeleting}
                className="flex-1 px-6 py-3 bg-[#F5F4F0] dark:bg-[#262626] text-[#6F6E6B] dark:text-[#B0B0B0] rounded-xl font-medium hover:bg-[#E0E0E0] dark:hover:bg-[#404040] transition-all disabled:opacity-50"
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
