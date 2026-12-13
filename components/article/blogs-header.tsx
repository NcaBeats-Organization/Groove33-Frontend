export function BlogsHeader() {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border px-6 pb-6 pt-12 md:px-8">
      <div>
        <p className="mono-label text-muted-foreground">Lecturas de bodega</p>
        <h1 className="display-title mt-3">Blogs</h1>
      </div>
      <p className="mono-label max-w-xs pb-2 text-muted-foreground">
        Música, discos y cultura de surco
      </p>
    </header>
  );
}
