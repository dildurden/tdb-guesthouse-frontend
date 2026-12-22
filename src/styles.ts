// Shared class names, so every screen uses the same look for the same thing.
export const labelClass = "mb-1 block text-sm font-semibold";

export const inputClass =
  "w-full rounded-md border border-line bg-white px-3 py-2 text-base aria-[invalid=true]:border-lamp aria-[invalid=true]:bg-lamp-tint";

export const selectClass = `${inputClass} select-chevron`;

export const panel = "rounded-lg border border-line bg-white p-4 sm:p-6";

export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-md bg-forest px-5 py-2.5 font-semibold text-white transition-colors hover:bg-forest-dark disabled:cursor-not-allowed disabled:opacity-60";

export const secondaryButton =
  "rounded-md border border-line bg-white px-4 py-2 font-semibold transition-colors hover:bg-mist";

export const dangerButton =
  "rounded-md bg-lamp px-4 py-2 font-semibold text-white transition-colors hover:brightness-90";

export const dangerOutlineButton =
  "rounded-md border border-lamp px-3 py-1.5 text-sm font-semibold text-lamp transition-colors hover:bg-lamp-tint disabled:cursor-not-allowed disabled:border-line disabled:text-ink/50 disabled:hover:bg-transparent";

export const textButton =
  "font-semibold text-forest underline underline-offset-4 hover:text-forest-dark";

export const alertBox =
  "rounded-md border border-lamp/40 bg-lamp-tint p-3 text-lamp";

export const emptyBox =
  "rounded-lg border border-dashed border-line p-6 text-center text-ink/75";

export const errorText = "mt-1 text-sm font-semibold text-lamp";

export const pill =
  "inline-block rounded-full px-2.5 py-0.5 text-sm font-semibold";
