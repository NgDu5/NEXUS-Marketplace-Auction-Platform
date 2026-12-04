export function Icon({ name, className = '', fill = false, label }: { name: string; className?: string; fill?: boolean; label?: string }) {
  return <span className={`material-symbols-outlined ${fill ? 'icon-fill' : ''} ${className}`} aria-hidden={label ? undefined : true} aria-label={label} role={label ? 'img' : undefined}>{name}</span>;
}
