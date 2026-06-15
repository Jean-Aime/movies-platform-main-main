export function SkeletonCard({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const w = { sm: 'w-32 md:w-36', md: 'w-40 md:w-48', lg: 'w-48 md:w-56' }[size];
  return (
    <div className={`${w} flex-shrink-0`}>
      <div className="rounded-lg aspect-[2/3] skeleton" />
      <div className="mt-2 space-y-1.5">
        <div className="h-3 rounded skeleton w-3/4" />
        <div className="h-3 rounded skeleton w-1/2" />
      </div>
    </div>
  );
}

export function SkeletonSlider({ title }: { title: string }) {
  return (
    <section className="mb-8">
      <div className="flex items-center mb-4 px-4 md:px-6">
        <h2 className="text-white font-semibold text-lg">{title}</h2>
      </div>
      <div className="flex gap-3 overflow-hidden px-4 md:px-6">
        {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    </section>
  );
}

export function SkeletonHero() {
  return (
    <div className="relative w-full skeleton" style={{ height: 'min(520px, 65vw)', minHeight: '320px' }}>
      <div className="absolute inset-0 bg-gradient-to-r from-surface-900/95 via-surface-900/60 to-transparent" />
      <div className="absolute bottom-8 left-6 md:left-10 space-y-4 w-72">
        <div className="h-4 rounded skeleton w-1/2" />
        <div className="h-12 rounded skeleton w-full" />
        <div className="h-4 rounded skeleton w-3/4" />
        <div className="flex gap-3 mt-2">
          <div className="h-11 w-36 rounded-lg skeleton" />
          <div className="h-11 w-40 rounded-lg skeleton" />
        </div>
      </div>
    </div>
  );
}
