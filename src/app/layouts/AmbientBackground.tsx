/**
 * The atmospheric ground behind every public page: the minimalist deep moss-green & warm
 * champagne-gold glow backdrop (`nexus-ambient-bg.jpg`) with fixed attachment so sections glide
 * smoothly over it without distracting from product cards.
 */
export function AmbientBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0b0f0d]" aria-hidden="true">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-fixed opacity-90"
        style={{ backgroundImage: "url('/assets/living-vault/nexus-ambient-bg.jpg')" }}
      />
      {/* Gentle edge vignette to preserve card contrast and depth */}
      <div className="absolute inset-0 bg-[radial-gradient(88%_76%_at_50%_46%,rgba(11,15,13,0.10)_0%,rgba(11,15,13,0.58)_100%)]" />
    </div>
  );
}
