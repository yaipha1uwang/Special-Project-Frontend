import useAuth from "@/utils/useAuth";

export default function LogoutPage() {
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut({
      callbackUrl: "/",
      redirect: true,
    });
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#F5F4F0] to-[#ECEAE7] dark:from-[#0F0F0F] dark:to-[#1A1A1A] p-4">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1E1E1E] p-8 md:p-10 shadow-xl text-center">
        <h1 className="text-4xl font-bold text-[#0D0D0D] dark:text-white mb-4 font-instrument-serif">
          Sign Out
        </h1>
        <p className="text-[#6F6E6B] dark:text-[#B0B0B0] mb-8">
          Are you sure you want to sign out?
        </p>

        <button
          onClick={handleSignOut}
          className="w-full rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] dark:bg-[#9D7DFF] dark:hover:bg-[#8B70F6] px-6 py-3 text-base font-semibold text-white transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#8B70F6] focus:ring-offset-2"
        >
          Sign Out
        </button>

        <a
          href="/dashboard"
          className="block mt-4 text-[#8B70F6] hover:text-[#7A5FE8] dark:text-[#9D7DFF] dark:hover:text-[#8B70F6] font-medium"
        >
          Cancel
        </a>
      </div>
    </div>
  );
}
