export default function Loading() {
  return (
    <div
      role="status"
      aria-label="جارٍ تحميل الصفحة"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6"
    >
      <div className="h-10 w-64 animate-pulse rounded-xl bg-sand-100" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-sand-200 bg-white">
            <div className="aspect-[4/3] animate-pulse bg-sand-100" />
            <div className="space-y-3 p-4">
              <div className="h-4 w-1/3 animate-pulse rounded bg-sand-100" />
              <div className="h-5 w-4/5 animate-pulse rounded bg-sand-100" />
              <div className="h-10 animate-pulse rounded-xl bg-sand-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
