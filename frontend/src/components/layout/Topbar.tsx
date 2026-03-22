import { Bell, Search, LogOut } from "lucide-react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";

interface TopbarProps {
  email?: string;
  onSignOut: () => void;
}

export function Topbar({ email, onSignOut }: TopbarProps) {
  return (
    <header className="sticky top-0 z-10 mb-4 flex items-center gap-3 rounded-2xl border border-slate-700 bg-mm-card p-3 shadow-soft">
      <div className="relative hidden flex-1 sm:block">
        <Search className="pointer-events-none absolute left-3 top-3 text-mm-text-secondary" size={16} />
        <Input className="pl-9" placeholder="Search journal, moods, tags..." aria-label="Search" />
      </div>
      <Button variant="ghost" size="sm" aria-label="Notifications">
        <Bell size={16} />
      </Button>
      <div className="rounded-xl bg-slate-800 px-3 py-1 text-base text-mm-text-secondary">
        {email || "Guest"}
      </div>
      <Button variant="soft" size="sm" onClick={onSignOut}>
        <LogOut size={14} className="mr-2" />
        Logout
      </Button>
    </header>
  );
}
