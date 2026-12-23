// Shows the moment Login or My Account is clicked, while the page arrives.
export default function Loading() {
  return (
    <div className="px-4 py-16" role="status" aria-label="Loading">
      <div className="card mx-auto grid max-w-md animate-pulse gap-5 p-8">
        <div className="mx-auto h-9 w-40 rounded-md bg-kraft-200" />
        <div className="h-12 rounded-md bg-kraft-200" />
        <div className="h-12 rounded-md bg-kraft-200" />
        <div className="h-12 rounded-md bg-kraft-200" />
      </div>
    </div>
  );
}
