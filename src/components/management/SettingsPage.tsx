"use client";

import { startTransition, useEffect, useState, type FormEvent } from "react";
import { BellRing, Building2, LockKeyhole, Palette, Save, ShieldCheck, UserRound } from "lucide-react";
import { useUi } from "@/components/ui";
import { useDemoStore } from "@/lib/demo-store";
import type { DemoSettings } from "@/lib/admin-data";
import { initials } from "@/lib/format";
import { Field, PageHeading, SelectField, TextField } from "./ui";

export default function SettingsPage() {
  const { notify } = useUi();
  const { settings, updateSettings } = useDemoStore();
  const [draft, setDraft] = useState(settings);
  const [saved, setSaved] = useState(false);
  const [profileImage, setProfileImage] = useState<{ name: string; url: string } | null>(null);
  useEffect(() => () => { if (profileImage) URL.revokeObjectURL(profileImage.url); }, [profileImage]);
  useEffect(() => startTransition(() => setDraft(settings)), [settings]);
  const update = <K extends keyof DemoSettings>(key: K, value: DemoSettings[K]) => { setDraft((current) => ({ ...current, [key]: value })); setSaved(false); };
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateSettings(draft);
    setSaved(true);
    notify("Settings saved in this browser demo");
  };

  return <div className="space-y-5">
    <PageHeading title="Settings" description="Manage your store profile and dashboard preferences." action={<button type="submit" form="settings-form" className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#111] px-3.5 text-xs font-semibold text-white hover:bg-neutral-800"><Save size={14} className="text-amber-400" />Save changes</button>} />
    <form id="settings-form" onSubmit={save} className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(280px,.65fr)]">
      <div className="space-y-4">
        <SettingsCard icon={<Building2 size={17} />} title="General settings" subtitle="Store details shown in your workspace."><div className="grid gap-x-4 sm:grid-cols-2"><Field label="Store name"><TextField required value={draft.storeName} onChange={(event) => update("storeName", event.target.value)} /></Field><Field label="Store email"><TextField type="email" required value={draft.storeEmail} onChange={(event) => update("storeEmail", event.target.value)} /></Field><Field label="Store phone"><TextField type="tel" required pattern="[+0-9() .-]{7,24}" value={draft.storePhone} onChange={(event) => update("storePhone", event.target.value)} /></Field><Field label="Currency"><SelectField value={draft.currency} onChange={(event) => update("currency", event.target.value)}><option value="USD">USD · US Dollar</option><option value="EUR">EUR · Euro</option><option value="GBP">GBP · Pound Sterling</option><option value="CAD">CAD · Canadian Dollar</option></SelectField></Field><div className="sm:col-span-2"><Field label="Store address"><TextField required value={draft.address} onChange={(event) => update("address", event.target.value)} /></Field></div><div className="sm:col-span-2"><Field label="Time zone"><SelectField value={draft.timezone} onChange={(event) => update("timezone", event.target.value)}><option value="America/Los_Angeles">Pacific Time · Los Angeles</option><option value="America/New_York">Eastern Time · New York</option><option value="Europe/London">Greenwich Mean Time · London</option><option value="Asia/Kabul">Afghanistan Time · Kabul</option><option value="UTC">Coordinated Universal Time · UTC</option></SelectField></Field></div></div></SettingsCard>

        <SettingsCard icon={<UserRound size={17} />} title="Profile settings" subtitle="Your demo admin profile."><div className="mb-4 flex items-center gap-3"><div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-amber-300 to-orange-500 text-sm font-bold text-neutral-950">{profileImage ? <span role="img" aria-label="Selected local profile image" className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url(${profileImage.url})` }} /> : initials(draft.name)}</div><div><p className="text-xs font-semibold text-neutral-800">Profile image</p><label className="mt-1 inline-block cursor-pointer text-[10px] font-semibold text-amber-700 hover:text-amber-800">{profileImage?.name || "Choose local image"}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { const file = event.target.files?.[0]; setProfileImage(file ? { name: file.name, url: URL.createObjectURL(file) } : null); setSaved(false); }} className="sr-only" /></label><p className="mt-0.5 text-[10px] text-neutral-400">Image preview stays local to this demo.</p></div></div><div className="grid gap-x-4 sm:grid-cols-2"><Field label="User name"><TextField required value={draft.name} onChange={(event) => update("name", event.target.value)} /></Field><Field label="Email"><TextField type="email" required value={draft.email} onChange={(event) => update("email", event.target.value)} /></Field></div></SettingsCard>

        <SettingsCard icon={<BellRing size={17} />} title="Notifications" subtitle="Choose which demo alerts should be enabled."><div className="divide-y divide-neutral-100">{([["emailNotifications", "Email notifications", "Weekly store performance summaries."], ["orderNotifications", "Order notifications", "New, pending and completed order alerts."], ["marketingNotifications", "Marketing notifications", "Campaign activity and performance updates."]] as const).map(([key, title, description]) => <Toggle key={key} title={title} description={description} checked={settings[key]} onChange={(checked) => update(key, checked)} />)}</div></SettingsCard>
      </div>

      <div className="space-y-4">
        <SettingsCard icon={<Palette size={17} />} title="Preferences" subtitle="Personalize your dashboard view."><div className="space-y-1"><Field label="Language"><SelectField value={draft.language} onChange={(event) => update("language", event.target.value)}><option>English</option><option>Dari</option><option>Pashto</option><option>Spanish</option></SelectField></Field><Field label="Theme"><SelectField value={draft.theme} onChange={(event) => update("theme", event.target.value)}><option>Light</option><option>Dark</option><option>Follow system</option></SelectField></Field><Field label="Default dashboard period"><SelectField value={draft.dashboardPeriod} onChange={(event) => update("dashboardPeriod", event.target.value)}><option>This month</option><option>Last month</option><option>Last 7 days</option></SelectField></Field></div></SettingsCard>

        <SettingsCard icon={<ShieldCheck size={17} />} title="Security" subtitle="Demo-only session preferences."><Field label="Automatic sign out"><SelectField value={draft.sessionTimeout} onChange={(event) => update("sessionTimeout", event.target.value)}><option>15 minutes</option><option>30 minutes</option><option>1 hour</option><option>Never</option></SelectField></Field><div className="mt-3 flex items-start gap-2 rounded-xl bg-neutral-50 p-3 text-[10px] leading-relaxed text-neutral-500"><LockKeyhole size={14} className="mt-0.5 shrink-0" />Password changes and session rules are not connected to a server in this frontend demo.</div><div className="mt-4 border-t border-neutral-100 pt-3"><p className="text-xs font-semibold text-neutral-700">Change password</p><div className="mt-2 grid gap-2"><TextField type="password" autoComplete="current-password" placeholder="Current password" aria-label="Current password (demo only)" /><TextField type="password" autoComplete="new-password" placeholder="New password" aria-label="New password (demo only)" /><TextField type="password" autoComplete="new-password" placeholder="Confirm new password" aria-label="Confirm password (demo only)" /></div><button type="button" onClick={() => notify("Password changes are not connected in this demo")} className="mt-2 h-9 rounded-xl border border-neutral-200 px-3 text-[11px] font-semibold text-neutral-600 hover:bg-neutral-50">Demo only · no password change</button></div></SettingsCard>
        {saved && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">Your settings were saved in this browser demo.</p>}
      </div>
    </form>
  </div>;
}

function SettingsCard({ icon, title, subtitle, children }: { icon: React.ReactNode; title: string; subtitle: string; children: React.ReactNode }) { return <section className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5"><div className="mb-4 flex items-center gap-2.5"><span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-50 text-amber-600">{icon}</span><div><h2 className="text-sm font-bold">{title}</h2><p className="mt-0.5 text-[10px] text-neutral-500">{subtitle}</p></div></div>{children}</section>; }
function Toggle({ title, description, checked, onChange }: { title: string; description: string; checked: boolean; onChange: (checked: boolean) => void }) { return <label className="flex cursor-pointer items-center justify-between gap-4 py-3"><span><b className="block text-xs text-neutral-700">{title}</b><small className="mt-0.5 block text-[10px] text-neutral-400">{description}</small></span><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 accent-amber-500" /></label>; }
