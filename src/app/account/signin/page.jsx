import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function SignInPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState("EMAIL"); // "EMAIL" | "OTP"
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!email) {
      setError("Please enter your email address");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to send OTP code");
      }

      setStep("OTP");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!otp || otp.length < 6) {
      setError("Please enter the 6-digit code");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/callback/email-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      if (!res.ok) {
        throw new Error("Invalid or expired code. Please try again.");
      }

      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#F5F4F0] to-[#ECEAE7] dark:from-[#0F0F0F] dark:to-[#1A1A1A] p-4">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1E1E1E] p-8 md:p-10 shadow-xl">

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-[#0D0D0D] dark:text-white mb-2 font-instrument-serif">
            Welcome Back
          </h1>
          <p className="text-[#6F6E6B] dark:text-[#B0B0B0]">
            {step === "EMAIL" ? "Sign in to continue your study journey" : `Enter the code sent to ${email}`}
          </p>
        </div>

        {step === "EMAIL" ? (
          <form noValidate onSubmit={handleSendOtp} className="space-y-5">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#0D0D0D] dark:text-white">
                Email
              </label>
              <input
                required
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6] focus:border-transparent"
              />
            </div>

            {error && (
              <div className="rounded-2xl bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-600 dark:text-red-400">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] dark:bg-[#9D7DFF] dark:hover:bg-[#8B70F6] px-6 py-3 text-base font-semibold text-white transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#8B70F6] focus:ring-offset-2 disabled:opacity-50"
            >
              {loading ? "Sending Code..." : "Send Verification Code"}
            </button>
          </form>
        ) : (
          <form noValidate onSubmit={handleVerifyOtp} className="space-y-5">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#0D0D0D] dark:text-white">
                6-Digit Login Code
              </label>
              <input
                required
                name="otp"
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))} // only numbers allowed
                placeholder="------"
                className="w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6] focus:border-transparent text-center tracking-[1em] text-lg font-bold"
              />
            </div>

            {error && (
              <div className="rounded-2xl bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-600 dark:text-red-400">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full rounded-2xl bg-[#4ECDC4] hover:bg-[#3EBCB4] px-6 py-3 text-base font-semibold text-white transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#3EBCB4] focus:ring-offset-2 disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Verify & Sign In"}
            </button>

            <button
              type="button"
              onClick={() => setStep("EMAIL")}
              disabled={loading}
              className="w-full mt-2 text-sm text-[#8B70F6] hover:text-[#7A5FE8] dark:text-[#9D7DFF] dark:hover:text-[#8B70F6] font-medium disabled:opacity-50"
            >
              Back to Email
            </button>
          </form>
        )}

        {step === "EMAIL" && (
          <p className="text-center text-sm text-[#6F6E6B] dark:text-[#B0B0B0] mt-5">
            Don't have an account?{" "}
            <a
              href="/account/signup"
              className="text-[#8B70F6] hover:text-[#7A5FE8] dark:text-[#9D7DFF] dark:hover:text-[#8B70F6] font-medium"
            >
              Sign up
            </a>
          </p>
        )}

      </div>
    </div>
  );
}
