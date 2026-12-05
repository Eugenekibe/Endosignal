"use client";

export default function QuickExit() {
  return (
    <button
      type="button"
      onClick={() => window.location.replace("https://www.google.com")}
      className="fixed bottom-5 right-5 z-50 rounded-full bg-plum px-5 py-3 text-sm font-bold text-white shadow-lg shadow-plum/20"
      aria-label="Quick exit"
    >
      Quick Exit
    </button>
  );
}
