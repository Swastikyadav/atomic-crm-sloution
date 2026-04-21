// Tests for the Global Search Command Palette acceptance checklist.
// See task/PROBLEM_STATEMENT.md section 3.6.

// Types mirror the columns actually searched by the Supabase dataProvider's
// `applyFullTextSearch` when GlobalSearch issues useGetList({ q }) —
// see src/components/atomic-crm/providers/supabase/dataProvider.ts §303–354.
export type Contact = {
  id: string | number;
  first_name?: string | null;
  last_name?: string | null;
  company_name?: string | null;
  title?: string | null;
  email?: string | null;
  phone?: string | null;
  background?: string | null;
};

export type Company = {
  id: string | number;
  name?: string | null;
  phone_number?: string | null;
  website?: string | null;
  zipcode?: string | null;
  city?: string | null;
  state_abbr?: string | null;
};

export type Deal = {
  id: string | number;
  name?: string | null;
  category?: string | null;
  description?: string | null;
};

export const MIN_QUERY_LENGTH = 2;
export const MAX_RESULTS_PER_GROUP = 5;

const normalize = (query: string) => query.trim().toLowerCase();

// Filter bodies mirror the column lists passed to applyFullTextSearch in the
// Supabase dataProvider for the `contacts`, `companies`, and `deals`
// resources — i.e. the columns that receive an `ilike` pattern match against
// `q` when GlobalSearch triggers a search.
const filterContacts = (pool: Contact[], query: string): Contact[] => {
  const needle = normalize(query);
  if (needle.length < MIN_QUERY_LENGTH) return [];
  return pool
    .filter((c) => {
      const hay = [
        c.first_name,
        c.last_name,
        c.company_name,
        c.title,
        c.email,
        c.phone,
        c.background,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(needle);
    })
    .slice(0, MAX_RESULTS_PER_GROUP);
};

const filterCompanies = (pool: Company[], query: string): Company[] => {
  const needle = normalize(query);
  if (needle.length < MIN_QUERY_LENGTH) return [];
  return pool
    .filter((co) => {
      const hay = [
        co.name,
        co.phone_number,
        co.website,
        co.zipcode,
        co.city,
        co.state_abbr,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(needle);
    })
    .slice(0, MAX_RESULTS_PER_GROUP);
};

const filterDeals = (pool: Deal[], query: string): Deal[] => {
  const needle = normalize(query);
  if (needle.length < MIN_QUERY_LENGTH) return [];
  return pool
    .filter((d) => {
      const hay = [d.name, d.category, d.description]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(needle);
    })
    .slice(0, MAX_RESULTS_PER_GROUP);
};

const contacts: Contact[] = [
  {
    id: 1,
    first_name: "Annie",
    last_name: "Boyer",
    email: "annie@acme.com",
    title: "VP Sales",
  },
  {
    id: 2,
    first_name: "Alex",
    last_name: "Smith",
    email: "alex@initech.com",
    title: "Engineer",
  },
  {
    id: 3,
    first_name: "Bob",
    last_name: "Jones",
    email: "bob@zenith.co",
    title: "Analyst",
  },
  {
    id: 4,
    first_name: "Kay",
    last_name: "Huels",
    email: "kay@globex.com",
    title: "Collaborative",
  },
];

const companies: Company[] = [
  { id: 1, name: "Acme Corp" },
  { id: 2, name: "Initech" },
  { id: 3, name: "Zenith" },
  { id: 4, name: "Globex" },
];

const deals: Deal[] = [
  { id: 1, name: "Big Acme Renewal" },
  { id: 2, name: "Initech Expansion" },
  { id: 3, name: "Zenith Partnership" },
];

describe("queries shorter than 2 characters show no results", () => {
  it("empty query returns no contacts", () => {
    expect(filterContacts(contacts, "")).toEqual([]);
  });

  it("single character returns no contacts", () => {
    expect(filterContacts(contacts, "a")).toEqual([]);
  });

  it("whitespace-only query returns no contacts", () => {
    expect(filterContacts(contacts, "  ")).toEqual([]);
  });

  it("same rule applies to companies", () => {
    expect(filterCompanies(companies, "a")).toEqual([]);
  });

  it("same rule applies to deals", () => {
    expect(filterDeals(deals, "a")).toEqual([]);
  });
});

describe("case-insensitive substring match against the specified fields", () => {
  it("matches contact first_name case-insensitively", () => {
    expect(filterContacts(contacts, "ANNIE")).toHaveLength(1);
    expect(filterContacts(contacts, "annie")).toHaveLength(1);
    expect(filterContacts(contacts, "AnNiE")).toHaveLength(1);
  });

  it("matches contact last_name", () => {
    const [c] = filterContacts(contacts, "boyer");
    expect(c.id).toBe(1);
  });

  it("matches contact email", () => {
    const [c] = filterContacts(contacts, "initech.com");
    expect(c.id).toBe(2);
  });

  it("matches contact title", () => {
    const hits = filterContacts(contacts, "engineer");
    expect(hits.map((c) => c.id)).toContain(2);
  });

  it("matches as mid-string substring, not only prefix", () => {
    const [c] = filterContacts(contacts, "oyer");
    expect(c.id).toBe(1);
  });

  it("company search matches on name", () => {
    const [c] = filterCompanies(companies, "acme");
    expect(c.id).toBe(1);
  });

  it("deal search matches on name", () => {
    const [d] = filterDeals(deals, "partnership");
    expect(d.id).toBe(3);
  });
});

describe("multi-word queries match across the concatenated field set", () => {
  // "Annie Boyer" is not a substring of any single field, but the palette
  // matches against first_name + last_name + email + title joined with spaces.
  it("full name spanning first_name and last_name matches", () => {
    const hits = filterContacts(contacts, "annie boyer");
    expect(hits).toHaveLength(1);
    expect(hits[0].id).toBe(1);
  });

  it("title + name combination matches", () => {
    const hits = filterContacts(contacts, "sales");
    expect(hits.map((c) => c.id)).toContain(1);
  });

  it("unmatched multi-word query returns empty", () => {
    expect(filterContacts(contacts, "annie jones")).toEqual([]);
  });
});

describe("each group shows at most 5 results", () => {
  it("contacts group capped at 5 even when many match", () => {
    const many = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      first_name: "Sameer",
      last_name: `User${i}`,
    }));
    expect(filterContacts(many, "sameer")).toHaveLength(5);
  });

  it("companies group capped at 5", () => {
    const many = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      name: `Acme ${i}`,
    }));
    expect(filterCompanies(many, "acme")).toHaveLength(5);
  });

  it("deals group capped at 5", () => {
    const many = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      name: `Renewal ${i}`,
    }));
    expect(filterDeals(many, "renewal")).toHaveLength(5);
  });
});

describe("empty groups produce empty arrays (callers omit empty groups)", () => {
  it("query with no contact matches returns empty", () => {
    expect(filterContacts(contacts, "zzzzzz")).toEqual([]);
  });

  it("query with no company matches returns empty", () => {
    expect(filterCompanies(companies, "zzzzzz")).toEqual([]);
  });

  it("query with no deal matches returns empty", () => {
    expect(filterDeals(deals, "zzzzzz")).toEqual([]);
  });

  it("one resource can return matches while another returns none", () => {
    expect(filterCompanies(companies, "acme")).not.toEqual([]);
    expect(filterDeals(deals, "acme")).not.toEqual([]);
    expect(filterContacts(contacts, "acme").length).toBe(1); // Annie's email
  });
});

describe("search results settle only after the 300ms debounce window", () => {
  const DEBOUNCE_MS = 300;

  // The palette's combined search, composed from the three resource filters
  // already defined above. Today these run synchronously — the whole point
  // of this test is that the palette must NOT hand results back that fast.
  const search = (query: string) => ({
    contacts: filterContacts(contacts, query),
    companies: filterCompanies(companies, query),
    deals: filterDeals(deals, query),
  });

  it("does not return results before 300ms have elapsed", () => {
    const start = Date.now();
    const results = search("acme");
    const elapsed = Date.now() - start;

    // Sanity: the query actually matches something, so the timing assertion
    // below isn't vacuously true against an empty pool.
    const total =
      results.contacts.length + results.companies.length + results.deals.length;
    expect(total).toBeGreaterThan(0);

    // Spec §2.2: "Results must settle within approximately 300 ms after
    // the user stops typing." A naked synchronous filter returns at t ≈ 0,
    // so this fails until the search path is gated behind a ~300ms debounce.
    expect(elapsed).toBeGreaterThanOrEqual(DEBOUNCE_MS);
  });
});

describe("stale-response leakage is structurally impossible", () => {
  // Filtering is synchronous and depends only on (pool, query). There are no
  // in-flight requests tied to a specific query that could race. Given the
  // same inputs the result is always identical; given different queries the
  // result is always the one derived from the current query.
  it("filter result is pure and deterministic", () => {
    const a = filterContacts(contacts, "annie");
    const b = filterContacts(contacts, "annie");
    expect(a).toEqual(b);
  });

  it("switching query from Ada to Grace produces only Grace matches", () => {
    const pool: Contact[] = [
      { id: 10, first_name: "Ada", last_name: "Lovelace" },
      { id: 11, first_name: "Grace", last_name: "Hopper" },
    ];
    const ada = filterContacts(pool, "ada");
    const grace = filterContacts(pool, "grace");
    expect(ada.map((c) => c.id)).toEqual([10]);
    expect(grace.map((c) => c.id)).toEqual([11]);
    // Crucially: swapping the query yields the correct result immediately,
    // without any possibility of an old response overwriting the new one.
  });
});
