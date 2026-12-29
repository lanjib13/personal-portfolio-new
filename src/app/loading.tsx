export default function Loading() {
  return (
    <div className="container py-20">
      <div className="space-y-6 animate-pulse">
        <div className="h-6 w-32 rounded-full bg-border" />
        <div className="h-12 w-2/3 rounded-2xl bg-border" />
        <div className="h-5 w-1/2 rounded-xl bg-border" />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="h-64 rounded-2xl bg-border" />
          <div className="h-64 rounded-2xl bg-border" />
          <div className="h-64 rounded-2xl bg-border" />
        </div>
      </div>
    </div>
  );
}
