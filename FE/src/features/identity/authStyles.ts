export const authInputClass = (error: boolean, padRight = false) =>
  `nx-auth-field w-full h-12 bg-black/40 border ${
    error
      ? 'border-red-500/60 ring-1 ring-red-500/30'
      : 'border-white/12 focus:border-[#c3a47b] focus:ring-1 focus:ring-[#c3a47b]/40'
  } rounded-xl pl-11 ${padRight ? 'pr-12' : 'pr-4'} text-[#f4f5f1] placeholder:text-white/40 font-body-md text-sm transition-all focus:outline-none`;
