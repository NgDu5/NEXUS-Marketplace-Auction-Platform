import { labels, toneClass, toneOf } from '../lib/labels';

export function Badge({ value, label, className = '' }: { value: unknown; label?: string; className?: string }) {
  const text = String(value ?? '');
  return <span className={`nx-chip ${toneClass[toneOf(text)]} ${className}`} data-status={text}>{label ?? labels[text] ?? text}</span>;
}

