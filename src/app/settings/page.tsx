"use client";

import { useEffect, useMemo, useState } from "react";
import SetioHeader from "@/components/layout/SetioHeader";
import { createClient } from "@/lib/supabase/client";

type SettingsTab =
  | "account"
  | "security"
  | "preferences"
  | "notifications"
  | "devices";

const TABS: { id: SettingsTab; label: string }[] = [
  { id: "account", label: "Account" },
  { id: "security", label: "Security" },
  { id: "preferences", label: "Preferences" },
  { id: "notifications", label: "Notifications" },
  { id: "devices", label: "Connected Devices" },
];

const inputClass =
  "w-full border border-(--line-light) bg-transparent p-3 text-[13px] text-(--text-main) outline-none";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("account");
  const [displayName, setDisplayName] = useState("New Athlete");
  const [email, setEmail] = useState("athlete@setiovelo.com");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [publicProfile, setPublicProfile] = useState(true);
  const [metricUnit, setMetricUnit] = useState(true);
  const [themeDense, setThemeDense] = useState(false);
  const [emailDigest, setEmailDigest] = useState(true);
  const [pushAlerts, setPushAlerts] = useState(true);
  const [eventReminders, setEventReminders] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    const load = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const user = session?.user ?? null;

      if (!user) return;

      const userDisplayName =
        (user.user_metadata?.full_name as string | undefined) ||
        (user.user_metadata?.name as string | undefined) ||
        user.email?.split("@")[0] ||
        "New Athlete";
      const city = user.user_metadata?.city as string | undefined;
      const country = user.user_metadata?.country as string | undefined;

      setDisplayName(userDisplayName);
      setEmail(user.email ?? "");
      setLocation(
        city && country ? `${city}, ${country}` : city || country || "",
      );
      setBio((user.user_metadata?.bio as string | undefined) || "");
    };

    load();
  }, [supabase]);

  const checklist = useMemo(() => {
    const hasName = displayName.trim().length > 1;
    const hasLocation = location.trim().length > 1;
    const hasBio = bio.trim().length > 1;
    const hasDevice = false;
    const hasRide = false;

    return [
      { label: "Add name", checked: hasName },
      { label: "Set location", checked: hasLocation },
      { label: "Upload profile photo", checked: hasBio },
      { label: "Connect device", checked: hasDevice },
      { label: "Log first ride", checked: hasRide },
    ];
  }, [displayName, location, bio]);

  const completion = Math.round(
    (checklist.filter((item) => item.checked).length / checklist.length) * 100,
  );

  const saveAccount = async () => {
    const [city, country] = location.split(",").map((v) => v.trim());

    const { error } = await supabase.auth.updateUser({
      email,
      data: {
        full_name: displayName,
        bio,
        city: city || undefined,
        country: country || undefined,
      },
    });

    setSaveMsg(error ? error.message : "Changes saved");
  };

  const updatePassword = async () => {
    if (!newPassword.trim()) {
      setSaveMsg("Enter a new password");
      return;
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setSaveMsg(error ? error.message : "Password updated");
    if (!error) {
      setCurrentPassword("");
      setNewPassword("");
    }
  };

  const renderLeftContent = () => {
    if (activeTab === "security") {
      return (
        <div className="mb-8 border border-(--line-light) bg-[#FBFBFB] p-10">
          <h2 className="mb-8 text-2xl uppercase tracking-[0.02em] [font-family:var(--font-space-grotesk)]">
            Security Access
          </h2>
          <div className="mb-6">
            <label className="mb-2 block text-[10px] uppercase tracking-widest text-(--text-muted)">
              Current Password
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="mb-8">
            <label className="mb-2 block text-[10px] uppercase tracking-widest text-(--text-muted)">
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={inputClass}
            />
          </div>
          <button
            type="button"
            onClick={updatePassword}
            className="cursor-pointer border border-(--text-main) bg-transparent px-8 py-4 text-[10px] font-bold uppercase tracking-widest hover:bg-(--text-main) hover:text-(--bg-color)"
          >
            Update Password
          </button>
        </div>
      );
    }

    if (activeTab === "preferences") {
      return (
        <div className="mb-8 border border-(--line-light) bg-[#FBFBFB] p-10">
          <h2 className="mb-8 text-2xl uppercase tracking-[0.02em] [font-family:var(--font-space-grotesk)]">
            Ride Preferences
          </h2>
          <div className="mb-6 flex items-center justify-between border-b border-(--line-light) pb-4">
            <span className="text-[11px] uppercase tracking-widest">
              Public Profile
            </span>
            <button
              type="button"
              onClick={() => setPublicProfile((v) => !v)}
              className={`h-6 w-10 border border-(--text-main) ${publicProfile ? "bg-(--text-main)" : "bg-transparent"}`}
            />
          </div>
          <div className="mb-6 flex items-center justify-between border-b border-(--line-light) pb-4">
            <span className="text-[11px] uppercase tracking-widest">
              Use Metric Units
            </span>
            <button
              type="button"
              onClick={() => setMetricUnit((v) => !v)}
              className={`h-6 w-10 border border-(--text-main) ${metricUnit ? "bg-(--text-main)" : "bg-transparent"}`}
            />
          </div>
          <div className="mb-8 flex items-center justify-between pb-2">
            <span className="text-[11px] uppercase tracking-widest">
              Dense Theme Grid
            </span>
            <button
              type="button"
              onClick={() => setThemeDense((v) => !v)}
              className={`h-6 w-10 border border-(--text-main) ${themeDense ? "bg-(--text-main)" : "bg-transparent"}`}
            />
          </div>
          <button
            type="button"
            onClick={() => setSaveMsg("Preferences saved")}
            className="cursor-pointer border border-(--text-main) bg-(--text-main) px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-(--bg-color) hover:text-gray-400"
          >
            Save Preferences
          </button>
        </div>
      );
    }

    if (activeTab === "notifications") {
      return (
        <div className="mb-8 border border-(--line-light) bg-[#FBFBFB] p-10">
          <h2 className="mb-8 text-2xl uppercase tracking-[0.02em] [font-family:var(--font-space-grotesk)]">
            Notification Matrix
          </h2>
          <div className="mb-6 flex items-center justify-between border-b border-(--line-light) pb-4">
            <span className="text-[11px] uppercase tracking-[0.1em]">
              Email Digest
            </span>
            <button
              type="button"
              onClick={() => setEmailDigest((v) => !v)}
              className={`h-6 w-10 border border-(--text-main) ${emailDigest ? "bg-(--text-main)" : "bg-transparent"}`}
            />
          </div>
          <div className="mb-6 flex items-center justify-between border-b border-(--line-light) pb-4">
            <span className="text-[11px] uppercase tracking-[0.1em]">
              Push Alerts
            </span>
            <button
              type="button"
              onClick={() => setPushAlerts((v) => !v)}
              className={`h-6 w-10 border border-(--text-main) ${pushAlerts ? "bg-(--text-main)" : "bg-transparent"}`}
            />
          </div>
          <div className="mb-8 flex items-center justify-between pb-2">
            <span className="text-[11px] uppercase tracking-[0.1em]">
              Event Reminders
            </span>
            <button
              type="button"
              onClick={() => setEventReminders((v) => !v)}
              className={`h-6 w-10 border border-(--text-main) ${eventReminders ? "bg-(--text-main)" : "bg-transparent"}`}
            />
          </div>
          <button
            type="button"
            onClick={() => setSaveMsg("Notification settings saved")}
            className="border border-(--text-main) bg-(--text-main) px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-(--bg-color)"
          >
            Save Notifications
          </button>
        </div>
      );
    }

    if (activeTab === "devices") {
      return (
        <div className="mb-8 border border-(--line-light) bg-[#FBFBFB] p-10">
          <h2 className="mb-8 text-2xl uppercase tracking-[0.02em] [font-family:var(--font-space-grotesk)]">
            Connected Devices
          </h2>
          <div className="mb-4 border border-(--line-light) p-4 text-[11px] uppercase tracking-[0.1em]">
            Garmin Edge 840{" "}
            <span className="float-right text-(--text-muted)">Connected</span>
          </div>
          <div className="mb-8 border border-(--line-light) p-4 text-[11px] uppercase tracking-[0.1em]">
            Wahoo Roam{" "}
            <span className="float-right text-(--text-muted)">Not Linked</span>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setSaveMsg("Device sync started")}
              className="border border-(--text-main) bg-transparent px-6 py-4 text-[10px] font-bold uppercase tracking-widest"
            >
              Sync Device
            </button>
            <button
              type="button"
              onClick={() => setSaveMsg("Device settings saved")}
              className="border border-(--text-main) bg-(--text-main) px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-(--bg-color)"
            >
              Save Device Settings
            </button>
          </div>
        </div>
      );
    }

    return (
      <>
        <div className="mb-8 border border-(--line-light) bg-[#FBFBFB] p-10">
          <h2 className="mb-8 text-2xl uppercase tracking-[0.02em] [font-family:var(--font-space-grotesk)]">
            Profile Settings
          </h2>
          <div className="mb-6">
            <label className="mb-2 block text-[10px] uppercase tracking-widest text-(--text-muted)">
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="mb-6">
            <label className="mb-2 block text-[10px] uppercase tracking-widest text-(--text-muted)">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="mb-6">
            <label className="mb-2 block text-[10px] uppercase tracking-widest text-(--text-muted)">
              Location (City/Region)
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Pyrenees, France"
              className={inputClass}
            />
          </div>
          <div className="mb-8">
            <label className="mb-2 block text-[10px] uppercase tracking-widest text-(--text-muted)">
              Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell the community about your journey..."
              className={inputClass}
            />
          </div>
          <button
            type="button"
            onClick={saveAccount}
            className="cursor-pointer border border-(--text-main) bg-(--text-main) px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-(--bg-color) hover:text-gray-400"
          >
            Save Changes
          </button>
        </div>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-(--bg-color) bg-[radial-gradient(var(--line-light)_0.5px,transparent_0.5px)] bg-size-[20px_20px] text-(--text-main) [font-family:var(--font-space-mono)]">
      <SetioHeader active="settings" />

      <nav className="border-b border-(--line-light) bg-(--bg-color) px-12 pt-20">
        <div className="flex gap-10">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative py-5 text-[11px] font-bold uppercase tracking-widest ${
                activeTab === tab.id
                  ? "text-(--text-main)"
                  : "text-(--text-muted)"
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <span className="absolute inset-x-0 -bottom-px h-0.5 bg-(--text-main)" />
              )}
            </button>
          ))}
        </div>
      </nav>

      <main className="mx-auto max-w-[1200px] p-12">
        {saveMsg && (
          <div className="mb-6 border border-(--line-light) bg-[#FBFBFB] px-4 py-3 text-[11px] uppercase tracking-widest">
            {saveMsg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
          <div>{renderLeftContent()}</div>

          <aside>
            <div className="border border-(--line-light) bg-[#FBFBFB] p-10">
              <span className="mb-6 block text-[10px] uppercase tracking-widest text-(--text-muted)">
                Profile Completeness
              </span>

              <div>
                {checklist.map((item) => (
                  <div
                    key={item.label}
                    className="mb-4 flex items-center gap-3 text-[11px] text-(--text-muted)"
                  >
                    <span
                      className={`h-4 w-4 border border-(--line-light) ${item.checked ? "border-(--text-main) bg-(--text-main) text-white" : ""} inline-flex items-center justify-center text-[10px]`}
                    >
                      {item.checked ? "✓" : ""}
                    </span>
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>

              <div className="mt-8 border-t border-(--line-light) pt-6">
                <span className="mb-2 block text-[10px] uppercase tracking-widest text-(--text-muted)">
                  Profile Strength
                </span>
                <div className="relative mt-2 h-1 bg-(--line-light)">
                  <div
                    className="absolute inset-y-0 left-0 bg-(--text-main)"
                    style={{ width: `${completion}%` }}
                  />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
