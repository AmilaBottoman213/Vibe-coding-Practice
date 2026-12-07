import { SettingsCard } from "../../components/settings/SettingsCard";
import { ThemeSwitcher } from "../../components/settings/ThemeSwitcher";

export default function AppearanceSettingsPage() {
  return (
    <div className="space-y-6 text-slate-100 text-left">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Appearance Configuration</h1>
        <p className="mt-1 text-xs text-gray-400">
          Personalize the active workspace color profiles.
        </p>
      </div>

      <SettingsCard
        title="Active Theme Profiles"
        description="Select the color template. This will sync on this browser terminal."
      >
        <ThemeSwitcher />
      </SettingsCard>
    </div>
  );
}
