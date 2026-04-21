// Narrow shape of records used by the global search palette and its tests.
// Kept minimal on purpose - only the fields the palette reads for display
// or matching. The canonical full types live in src/components/atomic-crm/types.ts.

export type Contact = {
  id: string | number;
  first_name?: string | null;
  last_name?: string | null;
  email?: string | null;
  title?: string | null;
  company_name?: string | null;
};

export type Company = {
  id: string | number;
  name: string;
  sector?: string | null;
};

export type Deal = {
  id: string | number;
  name: string;
  stage?: string | null;
  category?: string | null;
};
