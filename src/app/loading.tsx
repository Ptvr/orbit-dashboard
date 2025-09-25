export default function Loading() {
  return <div className="p-6">
    <div className="h-6 w-40 skeleton" />
    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
      {[...Array(3)].map((_,i)=><div key={i} className="h-28 rounded-2xl skeleton" />)}
    </div>
  </div>;
}
