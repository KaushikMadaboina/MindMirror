import { useState } from "react";
import { GlassCard } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";

export function SettingsPage() {
  const [name, setName] = useState("Mindful User");

  return (
    <GlassCard className="max-w-2xl">
      <h2 className="text-lg font-semibold">Profile Settings</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-200">Manage account identity and personalization.</p>
      <div className="mt-4 space-y-3">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Display name" />
        <Input placeholder="Timezone" defaultValue="Asia/Kolkata" />
      </div>
      <Button className="mt-4">Save Changes</Button>
    </GlassCard>
  );
}
