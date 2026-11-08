import { cva } from 'class-variance-authority';

/** A 3:2 flag (24 × 16): flags carry their own colours, not theme tokens. */
export const languageFlagVariants = cva('h-md w-xl shrink-0 rounded-2xs ring-1 ring-line');
