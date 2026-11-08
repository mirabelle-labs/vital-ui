import { cva } from 'class-variance-authority';

/** Docs on the left, what they relate to on the right: the same split as the playground above. */
export const componentDocsVariants = cva(
	'grid grid-cols-1 items-start gap-xl lg:grid-cols-[minmax(0,1fr)_20rem]'
);

export const componentDocsMainVariants = cva('flex min-w-0 flex-col gap-2xl');

export const componentDocsSectionVariants = cva('flex flex-col gap-xs');

export const componentDocsAsideVariants = cva('flex flex-col gap-md lg:sticky lg:top-24');

/** Long union types wrap inside their cell instead of stretching the table. */
export const componentDocsTypeVariants = cva('whitespace-normal break-words');

export const componentDocsLinksVariants = cva('flex flex-col gap-2xs');
