/** The same lightweight, text-free Living World scene used behind non-home routes. */
export function AmbientBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <iframe
        title=""
        tabIndex={-1}
        loading="eager"
        sandbox="allow-scripts allow-same-origin"
        src="/landing-pages/inner-green-3d.html?ambient=1"
        className="absolute inset-0 h-full w-full border-0 opacity-80"
      />
      <div className="absolute inset-0 bg-[#171a14]/55" />
      <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_50%,rgba(35,40,31,0.12)_0%,rgba(20,23,18,0.58)_100%)]" />
    </div>
  );
}
