export default function UrgentCard({ reasons, advice }: { reasons: string[]; advice: string }) {
  return (
    <section className="rounded-3xl border-2 border-red-300 bg-red-50 p-6 md:p-8">
      <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-red-700 text-2xl text-white">!</div>
      <h1 className="text-3xl font-bold text-red-900">Please seek care today</h1>
      {reasons.length > 0 && (
        <ul className="mt-5 space-y-2 text-lg text-red-900">
          {reasons.map((reason) => <li key={reason} className="flex gap-2"><span>•</span>{reason}</li>)}
        </ul>
      )}
      <p className="mt-5 text-lg font-medium text-red-950">{advice}</p>
    </section>
  );
}
