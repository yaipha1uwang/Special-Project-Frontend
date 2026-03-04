import { useState, useEffect } from "react";
import { ChevronRight, ChevronLeft, Check } from "lucide-react";
import useUser from "@/utils/useUser";

export default function OnboardingPage() {
  const { data: user } = useUser();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [dailyStudyHours, setDailyStudyHours] = useState(2);

  // New subject form
  const [newSubject, setNewSubject] = useState({
    name: "",
    exam_date: "",
    weak_areas: "",
  });

  useEffect(() => {
    checkOnboardingStatus();
  }, []);

  const checkOnboardingStatus = async () => {
    try {
      const res = await fetch("/api/profile");
      if (res.ok) {
        const data = await res.json();
        if (data.profile?.onboarding_completed) {
          if (typeof window !== "undefined") {
            window.location.href = "/dashboard";
          }
        }
      }
    } catch (error) {
      console.error("Failed to check onboarding status:", error);
    }
  };

  const handleAddSubject = () => {
    if (newSubject.name) {
      setSubjects([...subjects, { ...newSubject, id: Date.now() }]);
      setNewSubject({ name: "", exam_date: "", weak_areas: "" });
    }
  };

  const handleRemoveSubject = (id) => {
    setSubjects(subjects.filter((s) => s.id !== id));
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      // Save profile
      await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          daily_study_hours: dailyStudyHours,
          onboarding_completed: true,
        }),
      });

      // Save subjects
      for (const subject of subjects) {
        await fetch("/api/subjects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: subject.name,
            exam_date: subject.exam_date || null,
            weak_areas: subject.weak_areas || null,
          }),
        });
      }

      // Redirect to dashboard
      if (typeof window !== "undefined") {
        window.location.href = "/dashboard";
      }
    } catch (error) {
      console.error("Failed to complete onboarding:", error);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F5F4F0] to-[#ECEAE7] dark:from-[#0F0F0F] dark:to-[#1A1A1A] p-4">
      <div className="w-full max-w-2xl bg-white dark:bg-[#1E1E1E] rounded-3xl p-8 md:p-12 shadow-xl">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0]">
              Step {step} of 3
            </span>
            <span className="text-sm font-medium text-[#8B70F6]">
              {Math.round((step / 3) * 100)}%
            </span>
          </div>
          <div className="h-2 bg-[#E0E0E0] dark:bg-[#404040] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#8B70F6] transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        {/* Step 1: Welcome */}
        {step === 1 && (
          <div>
            <h1 className="text-4xl font-bold text-[#0D0D0D] dark:text-white mb-4 font-libre-caslon">
              Welcome to CogniX Planner!
            </h1>
            <p className="text-[#6F6E6B] dark:text-[#B0B0B0] mb-6">
              Let's personalize your study experience. We'll help you set up
              your subjects, plan your schedule, and track your progress with
              AI-powered insights.
            </p>
            <div className="bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl p-6 mb-6">
              <h3 className="font-semibold text-[#0D0D0D] dark:text-white mb-3">
                What you'll get:
              </h3>
              <ul className="space-y-2">
                <li className="flex items-center gap-3 text-[#6F6E6B] dark:text-[#B0B0B0]">
                  <Check size={20} className="text-[#8B70F6]" />
                  Smart study schedules with spaced repetition
                </li>
                <li className="flex items-center gap-3 text-[#6F6E6B] dark:text-[#B0B0B0]">
                  <Check size={20} className="text-[#8B70F6]" />
                  AI-powered study assistant
                </li>
                <li className="flex items-center gap-3 text-[#6F6E6B] dark:text-[#B0B0B0]">
                  <Check size={20} className="text-[#8B70F6]" />
                  Pomodoro timer for focused sessions
                </li>
                <li className="flex items-center gap-3 text-[#6F6E6B] dark:text-[#B0B0B0]">
                  <Check size={20} className="text-[#8B70F6]" />
                  Progress tracking and analytics
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Step 2: Study Preferences */}
        {step === 2 && (
          <div>
            <h2 className="text-3xl font-bold text-[#0D0D0D] dark:text-white mb-4 font-libre-caslon">
              Study Preferences
            </h2>
            <p className="text-[#6F6E6B] dark:text-[#B0B0B0] mb-6">
              Tell us about your study habits
            </p>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2">
                  Daily study hours
                </label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={dailyStudyHours}
                  onChange={(e) =>
                    setDailyStudyHours(parseInt(e.target.value) || 2)
                  }
                  className="w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]"
                />
                <p className="text-sm text-[#6F6E6B] dark:text-[#B0B0B0] mt-2">
                  Recommended: 2-4 hours per day for optimal learning
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Add Subjects */}
        {step === 3 && (
          <div>
            <h2 className="text-3xl font-bold text-[#0D0D0D] dark:text-white mb-4 font-libre-caslon">
              Add Your Subjects
            </h2>
            <p className="text-[#6F6E6B] dark:text-[#B0B0B0] mb-6">
              Add the subjects you're currently studying
            </p>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2">
                  Subject Name
                </label>
                <input
                  type="text"
                  value={newSubject.name}
                  onChange={(e) =>
                    setNewSubject({ ...newSubject, name: e.target.value })
                  }
                  placeholder="e.g., Mathematics, Physics"
                  className="w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2">
                  Exam Date (Optional)
                </label>
                <input
                  type="date"
                  value={newSubject.exam_date}
                  onChange={(e) =>
                    setNewSubject({ ...newSubject, exam_date: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2">
                  Weak Areas (Optional)
                </label>
                <textarea
                  value={newSubject.weak_areas}
                  onChange={(e) =>
                    setNewSubject({ ...newSubject, weak_areas: e.target.value })
                  }
                  placeholder="e.g., Calculus, Quantum Mechanics"
                  rows="2"
                  className="w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6] resize-none"
                />
              </div>

              <button
                onClick={handleAddSubject}
                disabled={!newSubject.name}
                className="w-full px-6 py-3 rounded-2xl bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white font-medium hover:bg-[#ECEAE7] dark:hover:bg-[#333333] transition-colors disabled:opacity-50"
              >
                + Add Subject
              </button>
            </div>

            {subjects.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-semibold text-[#0D0D0D] dark:text-white">
                  Added Subjects ({subjects.length})
                </h3>
                {subjects.map((subject) => (
                  <div
                    key={subject.id}
                    className="flex items-center justify-between p-4 rounded-2xl bg-[#F5F4F0] dark:bg-[#262626]"
                  >
                    <div>
                      <h4 className="font-medium text-[#0D0D0D] dark:text-white">
                        {subject.name}
                      </h4>
                      {subject.exam_date && (
                        <p className="text-sm text-[#6F6E6B] dark:text-[#B0B0B0]">
                          Exam:{" "}
                          {new Date(subject.exam_date).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleRemoveSubject(subject.id)}
                      className="text-red-600 hover:text-red-700 font-medium text-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-[#E0E0E0] dark:border-[#404040]">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl text-[#6F6E6B] dark:text-[#B0B0B0] hover:bg-[#F5F4F0] dark:hover:bg-[#262626] transition-colors"
            >
              <ChevronLeft size={20} />
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] text-white font-medium transition-colors ml-auto"
            >
              Next
              <ChevronRight size={20} />
            </button>
          ) : (
            <button
              onClick={handleComplete}
              disabled={loading || subjects.length === 0}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] text-white font-medium transition-colors disabled:opacity-50 ml-auto"
            >
              {loading ? "Setting up..." : "Complete Setup"}
              <Check size={20} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
