import { useId, useState } from 'react';
import type { ChangeEvent } from 'react';

export type Rules<K extends string> = Record<K, (value: string, values: Record<K, string>) => string | null>;

/**
 * Field state for the auth forms. Errors are computed live but only shown once a field has been left (blur) or the form has been submitted,
 * so nobody is told "invalid e-mail" after typing a single letter; once an error is visible it clears as soon as the value is fixed.
 */
export function useAuthForm<K extends string>(initial: Record<K, string>, rules: Rules<K>) {
  const prefix = useId();
  const names = Object.keys(rules) as K[];
  const [values, setValues] = useState(initial);
  const [touched, setTouched] = useState<Partial<Record<K, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const errors = Object.fromEntries(names.map((n) => [n, rules[n](values[n], values)])) as Record<K, string | null>;
  const id = (name: K) => `${prefix}-${name}`;
  const error = (name: K) => (touched[name] || submitted ? errors[name] : null);
  const valid = (name: K) => touched[name] === true && errors[name] === null && values[name] !== '';

  return {
    values, errors, id, error, valid,
    set: (name: K, value: string) => setValues((v) => ({ ...v, [name]: value })),
    /** Props for the input element of a field. */
    input: (name: K) => ({
      id: id(name), name, value: values[name],
      onChange: (e: ChangeEvent<HTMLInputElement>) => setValues((v) => ({ ...v, [name]: e.target.value })),
      onBlur: () => setTouched((t) => ({ ...t, [name]: true })),
      'aria-invalid': error(name) ? true : undefined,
      'aria-describedby': error(name) ? `${id(name)}-error` : undefined,
    }),
    /** Shows every error and moves focus to the first invalid field. Returns true when the form may be sent. */
    submit: (): boolean => {
      setSubmitted(true);
      const first = names.find((n) => errors[n]);
      if (first) document.getElementById(id(first))?.focus();
      return !first;
    },
  };
}
