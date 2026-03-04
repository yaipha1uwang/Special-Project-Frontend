import Sidebar from "./Sidebar";
import useUser from "@/utils/useUser";
import { useEffect } from "react";

export default function DashboardLayout({ children }) {
  const { data: user, loading } = useUser();

  useEffect(() => {
    if (!loading && !user) {
      if (typeof window !== "undefined") {
        window.location.href =
          "/account/signin?callbackUrl=" + window.location.pathname;
      }
    }
  }, [user, loading]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F4F0] dark:bg-[#0F0F0F]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#8B70F6] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#6F6E6B] dark:text-[#B0B0B0]">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen flex bg-[#F5F4F0] dark:bg-[#0F0F0F]">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
