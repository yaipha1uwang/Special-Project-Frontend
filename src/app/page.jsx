import { useEffect } from "react";
import useUser from "@/utils/useUser";

export default function HomePage() {
  const { data: user, loading } = useUser();

  useEffect(() => {
    if (!loading) {
      if (typeof window !== "undefined") {
        if (user) {
          window.location.href = "/dashboard";
        } else {
          window.location.href = "/account/signin";
        }
      }
    }
  }, [user, loading]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F5F4F0] to-[#ECEAE7] dark:from-[#0F0F0F] dark:to-[#1A1A1A]">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-[#8B70F6] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-[#6F6E6B] dark:text-[#B0B0B0]">Loading...</p>
      </div>
    </div>
  );
}
