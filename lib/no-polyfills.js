// Replaces next/dist/build/polyfills/polyfill-module in the browser bundle (see next.config.mjs).
// That module patches String#trimStart/trimEnd, Symbol#description, Array#flat/flatMap/at,
// Promise#finally, Object.fromEntries/hasOwn and URL.canParse — all native in every browser
// Next 16 supports (Chrome/Edge/Firefox 111+, Safari 16.4+), so it was dead weight that
// Lighthouse flags as "Legacy JavaScript".
export {};
