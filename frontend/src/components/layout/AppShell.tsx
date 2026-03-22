import { AnimatePresence, motion } from "framer-motion";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { ChatUI } from "../chat/ChatUI";
import { useAuthContext } from "../../providers/AuthProvider";

export function AppShell() {
  const { user, loading, signOut } = useAuthContext();
  const location = useLocation();

  if (loading) {
    return <div className="grid min-h-screen place-items-center">Loading...</div>;
  }

  return (
    <div className="flex w-screen min-h-screen overflow-x-hidden bg-app">
      <Sidebar />
      {/* Reduced shell padding keeps content dense and avoids large empty margins on wide screens. */}
      <main className="min-w-0 flex-1 space-y-4 p-4 text-[1.05rem] md:p-5">
        <Topbar email={user?.email} onSignOut={signOut} />
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="space-y-4"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <ChatUI />
    </div>
  );
}
