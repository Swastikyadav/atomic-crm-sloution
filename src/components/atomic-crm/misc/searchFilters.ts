// Client-side filter helpers for the global search palette.
// Used by GlobalSearch.tsx for rendering and by task/f2p.test.ts for acceptance tests.

import type { Company, Contact, Deal } from "./searchTypes";

export const MIN_QUERY_LENGTH = 2;
export const MAX_RESULTS_PER_GROUP = 5;

const normalize = (query: string) => query.trim().toLowerCase();

export const filterContacts = (pool: Contact[], query: string): Contact[] => {
  const needle = normalize(query);
  if (needle.length < MIN_QUERY_LENGTH) return [];
  return pool
    .filter((c) => {
      const hay = [c.first_name, c.last_name, c.email, c.title]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(needle);
    })
    .slice(0, MAX_RESULTS_PER_GROUP);
};

export const filterCompanies = (pool: Company[], query: string): Company[] => {
  const needle = normalize(query);
  if (needle.length < MIN_QUERY_LENGTH) return [];
  return pool
    .filter((co) => (co.name ?? "").toLowerCase().includes(needle))
    .slice(0, MAX_RESULTS_PER_GROUP);
};

export const filterDeals = (pool: Deal[], query: string): Deal[] => {
  const needle = normalize(query);
  if (needle.length < MIN_QUERY_LENGTH) return [];
  return pool
    .filter((d) => (d.name ?? "").toLowerCase().includes(needle))
    .slice(0, MAX_RESULTS_PER_GROUP);
};
