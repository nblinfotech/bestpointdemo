"use client";

import { useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { Check, Eye, EyeOff, KeyRound, LogOut, ShieldCheck, Timer, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { changePassword, currentUser, passwordChangedAt, passwordProblems, passwordRules, strength, usingDefaultPassword } from "@/lib/admin/auth";
import { refreshAuth, setSession, subscribeAuth } from "./AdminShell";
import { useAdmin } from "./useAdmin";
import { Btn, Card, PageHeader, useToast } from "./ui";

const levels = [
  { label: "", color: "bg-[#e3e6ee]", text: "" },
  { label: "Weak", color: "bg-[#e5484d]", text: "text-[#b42318]" },
  { label: "Fair", color: "bg-[#f59e0b]", text: "text-[#8a5a00]" },
  { label: "Good", color: "bg-[#2440f0]", text: "text-[#1f36c9]" },
  { label: "Strong", color: "bg-[#1fa463]", text: "text-[#137a47]" },
];

export function SecurityAdmin() {
  const toast = useToast();
  const { save } = useAdmin();
  const startUser = useSyncExternalStore(subscribeAuth, currentUser, () => "admin");
  const isDefault = useSyncExternalStore(subscribeAuth, usingDefaultPassword, () => false);
  const changedAt = useSyncExternalStore(subscribeAuth, passwordChangedAt, () => null);
  const [user, setUser] = useState(startUser);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const score = strength(next, user);
  const problems = passwordProblems(next, user);
  const matches = confirm.length > 0 && confirm === next;
  const ready = current.length > 0 && next.length > 0 && problems.length === 0 && matches;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    setError("");
    const r = await changePassword(current, user, next);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setCurrent("");
    setNext("");
    setConfirm("");
    refreshAuth();
    save((d) => d, "Changed the admin password");
    toast("Password changed. Use it next time you sign in.");
  };

  const field = (label: string, value: string, set: (v: string) => void, auto: string, extra?: React.ReactNode) => (
    <label className="block">
      <span className="mb-1.5 block font-semibold">{label}</span>
      <span className="relative block">
        <input
          type={show ? "text" : "password"}
          autoComplete={auto}
          value={value}
          onChange={(e) => set(e.target.value)}
          className="w-full rounded-[12px] border border-[#d5d9e3] bg-white px-4 py-3 pr-12 text-[1rem] outline-none focus:border-[#2440f0] focus:ring-4 focus:ring-[#2440f0]/15"
        />
        {extra}
      </span>
    </label>
  );

  return (
    <>
      <PageHeader title="Password & security" intro="Keep the admin panel safe. Choose a strong password that only you and trusted staff know." />

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Card title="Change password">
          <form onSubmit={submit} className="grid gap-4">
            <label className="block">
              <span className="mb-1.5 block font-semibold">Username</span>
              <input value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} className="w-full rounded-[12px] border border-[#d5d9e3] bg-white px-4 py-3 text-[1rem] outline-none focus:border-[#2440f0] focus:ring-4 focus:ring-[#2440f0]/15" />
              <span className="mt-1.5 block text-sm text-[#5b6480]">You can change it here too. Letters, numbers, dots and dashes.</span>
            </label>
            {field("Current password", current, setCurrent, "current-password")}
            {field(
              "New password",
              next,
              setNext,
              "new-password",
              <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide passwords" : "Show passwords"} className="absolute right-1.5 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-[10px] text-[#5b6480] hover:bg-[#f3f4f8]">
                {show ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
              </button>,
            )}

            {/* Strength meter */}
            <div aria-live="polite">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4].map((n) => (
                  <motion.span key={n} className={cn("h-2 flex-1 rounded-full", score >= n ? levels[score].color : "bg-[#e3e6ee]")} initial={false} animate={{ opacity: score >= n ? 1 : 0.7 }} />
                ))}
              </div>
              {next && <p className={cn("mt-1.5 text-sm font-semibold", levels[score].text)}>Password strength: {levels[score].label}</p>}
            </div>

            <ul className="grid gap-1.5 rounded-[14px] bg-[#f6f7fb] p-4 sm:grid-cols-2">
              {passwordRules.map((r) => {
                const ok = r.test(next);
                return (
                  <li key={r.key} className={cn("flex items-center gap-2 text-sm", ok ? "text-[#137a47]" : "text-[#5b6480]")}>
                    <span className={cn("grid size-5 shrink-0 place-items-center rounded-full", ok ? "bg-[#1fa463] text-white" : "bg-[#e3e6ee] text-[#8a91a6]")}>
                      {ok ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : <X className="size-3" strokeWidth={3} aria-hidden />}
                    </span>
                    {r.label}
                  </li>
                );
              })}
            </ul>
            {next && problems.filter((p) => !passwordRules.some((r) => r.label === p)).map((p) => (
              <p key={p} className="text-sm text-[#8a5a00]">
                {p}
              </p>
            ))}

            {field("Type the new password again", confirm, setConfirm, "new-password")}
            {confirm && !matches && <p className="-mt-2 text-sm text-[#b42318]">The two new passwords do not match yet.</p>}

            {error && (
              <p role="alert" className="rounded-[12px] bg-[#fdecec] px-4 py-3 text-sm text-[#b42318]">
                {error}
              </p>
            )}
            <Btn type="submit" size="lg" disabled={!ready || busy}>
              <KeyRound className="size-5" aria-hidden /> {busy ? "Saving…" : "Change password"}
            </Btn>
          </form>
        </Card>

        <div className="grid content-start gap-6">
          <Card>
            <div className="flex items-start gap-4">
              <span className={cn("grid size-12 shrink-0 place-items-center rounded-[14px]", isDefault ? "bg-[#fff3cf] text-[#8a5a00]" : "bg-[#e3f6ec] text-[#137a47]")}>
                <ShieldCheck className="size-6" aria-hidden />
              </span>
              <div>
                <p className="font-display text-lg font-semibold">{isDefault ? "Using the first-time password" : "Your own password is set"}</p>
                <p className="mt-1 text-[#4b5470]">{isDefault ? "Change it now so only you can sign in." : changedAt ? `Last changed ${new Date(changedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.` : ""}</p>
              </div>
            </div>
          </Card>
          <Card title="How the panel protects you">
            <ul className="grid gap-4 text-[0.97rem]">
              <li className="flex gap-3">
                <KeyRound className="mt-0.5 size-5 shrink-0 text-[#2440f0]" aria-hidden />
                <span>Your password is scrambled before it is saved on the server, so nobody can read it back. Changing it signs out every other phone and computer.</span>
              </li>
              <li className="flex gap-3">
                <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#2440f0]" aria-hidden />
                <span>After five wrong tries, sign-in pauses for a minute to stop guessing.</span>
              </li>
              <li className="flex gap-3">
                <Timer className="mt-0.5 size-5 shrink-0 text-[#2440f0]" aria-hidden />
                <span>You are signed out automatically after 30 minutes without activity.</span>
              </li>
            </ul>
            <Btn tone="plain" className="mt-5 w-full" onClick={() => setSession(false)}>
              <LogOut className="size-4" aria-hidden /> Sign out now
            </Btn>
          </Card>
        </div>
      </div>
    </>
  );
}
