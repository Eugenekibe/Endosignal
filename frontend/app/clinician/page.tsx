"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../lib/api";

export default function ClinicianLoginPage() {
  const router = useRouter();
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (sessionStorage.getItem("endosignal-clinician-key")) router.replace("/clinician/queue");
  }, [router]);
  const login = async () => {
    if (!key.trim()) { setError("Enter the clinician key."); return; }
    try {
      await api.getQueue(key.trim());
      sessionStorage.setItem("endosignal-clinician-key", key.trim());
      router.push("/clinician/queue");
    } catch (err) {
      if (err instanceof Error) setError((err as Error & { status?: number }).status === 401 ? "Invalid clinician key." : err.message);
      else setError("Unable to verify clinician access.");
    }
  };
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8f5f7] px-5">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl">
        <div className="text-sm font-black tracking-[0.14em] text-plum">ENDOSIGNAL</div>
        <h1 className="mt-6 text-3xl font-bold text-slate-900">Clinician access</h1>
        <p className="mt-2 text-slate-500">Enter the secure key provided for this workspace.</p>
        <label className="mt-6 block text-sm font-bold text-slate-700" htmlFor="clinician-key">Clinician key</label>
        <input id="clinician-key" type="password" value={key} onChange={(event) => setKey(event.target.value)} onKeyDown={(event) => event.key === "Enter" && login()} className="mt-2 h-14 w-full rounded-xl border border-slate-300 px-4 outline-none focus:border-plum" />
        {error && <p className="mt-3 text-sm font-semibold text-red-700">{error}</p>}
        <button type="button" onClick={login} className="mt-5 h-14 w-full rounded-xl bg-plum font-bold text-white">Continue</button>
      </section>
    </main>
  );
}
