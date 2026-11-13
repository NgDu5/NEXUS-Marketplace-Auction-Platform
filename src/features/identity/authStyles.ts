export const authInputClass = (error: boolean, padRight = false) =>
  `nx-auth-field w-full h-12 bg-surface-container-high rounded-lg pl-11 ${padRight ? 'pr-12' : 'pr-4'} text-on-surface placeholder:text-outline font-body-md text-body-md transition-shadow focus:outline-none focus:ring-2 ${error ? 'ring-1 ring-error focus:ring-error' : 'focus:ring-primary'}`;
