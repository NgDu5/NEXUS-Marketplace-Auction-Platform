import { useState, type FocusEvent } from 'react';

type Rules = Record<string, (value: string) => string | null>;

/** Field messages for a plain form: checked when the field is left and again when the form is sent, cleared while typing. */
export function useFieldProblems(rules: Rules) {
  const [problems, setProblems] = useState<Record<string, string>>({});
  const set = (name: string, problem: string | null) => setProblems((now) => {
    const next = { ...now };
    if (problem) next[name] = problem; else delete next[name];
    return next;
  });
  const field = (name: string) => ({
    onBlur: (e: FocusEvent<HTMLInputElement>) => { if (e.target.value.trim()) set(name, rules[name]!(e.target.value)); },
    onInput: () => { if (problems[name]) set(name, null); },
    'aria-invalid': problems[name] ? true : undefined,
  });
  /** True when every field passes; otherwise shows all messages and focuses the first wrong field. */
  const checkAll = (form: HTMLFormElement) => {
    const data = new FormData(form);
    const found = Object.fromEntries(Object.entries(rules).flatMap(([name, rule]) => {
      const problem = rule(String(data.get(name) ?? ''));
      return problem ? [[name, problem]] : [];
    }));
    setProblems(found);
    const first = Object.keys(found)[0];
    if (first) (form.elements.namedItem(first) as HTMLInputElement | null)?.focus();
    return !first;
  };
  const message = (name: string) => problems[name]
    ? <span className="font-label-sm text-label-sm text-error normal-case tracking-normal" role="alert">{problems[name]}</span> : null;
  return { field, checkAll, message };
}
