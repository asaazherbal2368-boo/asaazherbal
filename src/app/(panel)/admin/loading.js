// Shows the moment a menu item is clicked, while the page's data arrives.
export default function Loading() {
  return (
    <div className="grid animate-pulse gap-6" role="status" aria-label="Loading">
      <div className="h-9 w-48 rounded-md bg-kraft-200" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => <div key={i} className="h-24 rounded-lg bg-kraft-200" />)}
      </div>
      {Array.from({ length: 4 }, (_, i) => <div key={i} className="h-16 rounded-lg bg-kraft-200" />)}
    </div>
  );
}
