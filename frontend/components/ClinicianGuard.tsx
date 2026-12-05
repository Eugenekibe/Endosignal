"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ClinicianGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!sessionStorage.getItem("endosignal-clinician-key")) router.replace("/clinician");
    else setReady(true);
  }, [router]);
  if (!ready) return <div className="min-h-[50vh] p-10 text-center text-slate-600">Checking clinician access…</div>;
  return <>{children}</>;
}
