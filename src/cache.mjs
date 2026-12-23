const FRESH_SECONDS = 3_600;
const STALE_SECONDS = 86_400;

export const cacheControl = (now, changesAt) => {
  const remaining = Math.floor((changesAt - now) / 1000);
  const fresh = Math.min(FRESH_SECONDS, remaining);
  const stale = Math.min(STALE_SECONDS, remaining - fresh);
  return `public, max-age=${fresh}, stale-while-revalidate=${stale}`;
};
