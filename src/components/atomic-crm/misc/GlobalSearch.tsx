import {
  Briefcase,
  Building,
  CornerDownLeft,
  Loader2,
  Search,
  Users,
} from "lucide-react";
import { useGetList } from "ra-core";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";

import {
  CommandDialog,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandEmpty,
} from "@/components/ui/command";

export const GlobalSearch = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 300);
  const navigate = useNavigate();

  const isMac = useMemo(
    () =>
      typeof navigator !== "undefined" &&
      /mac/i.test(navigator.platform || navigator.userAgent),
    [],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const hasMinQuery = query.trim().length >= 2;
  const isDebouncing = hasMinQuery && query !== debouncedQuery;

  const contacts = useGetList(
    "contacts",
    {
      pagination: { page: 1, perPage: 500 },
      sort: { field: "last_name", order: "ASC" },
    },
    { enabled: open },
  );

  const companies = useGetList(
    "companies",
    {
      pagination: { page: 1, perPage: 500 },
      sort: { field: "name", order: "ASC" },
    },
    { enabled: open },
  );

  const deals = useGetList(
    "deals",
    {
      pagination: { page: 1, perPage: 500 },
      sort: { field: "name", order: "ASC" },
    },
    { enabled: open },
  );

  const needle = debouncedQuery.trim().toLowerCase();

  const contactRows = useMemo(() => {
    if (!hasMinQuery || !needle) return [];
    return (contacts.data ?? [])
      .filter((c: Contact) => {
        const hay = [c.first_name, c.last_name, c.email, c.title]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return hay.includes(needle);
      })
      .slice(0, 5);
  }, [contacts.data, hasMinQuery, needle]);

  const companyRows = useMemo(() => {
    if (!hasMinQuery || !needle) return [];
    return (companies.data ?? [])
      .filter((co: Company) => (co.name ?? "").toLowerCase().includes(needle))
      .slice(0, 5);
  }, [companies.data, hasMinQuery, needle]);

  const dealRows = useMemo(() => {
    if (!hasMinQuery || !needle) return [];
    return (deals.data ?? [])
      .filter((d: Deal) => (d.name ?? "").toLowerCase().includes(needle))
      .slice(0, 5);
  }, [deals.data, hasMinQuery, needle]);

  const totalRows = contactRows.length + companyRows.length + dealRows.length;

  const someFetching =
    contacts.isFetching || companies.isFetching || deals.isFetching;
  const isLoading = hasMinQuery && (isDebouncing || someFetching);
  const allResolved = hasMinQuery && !isDebouncing && !someFetching;
  const hasError =
    hasMinQuery && !!(contacts.error || companies.error || deals.error);

  const activateContact = (id: string | number) => {
    setOpen(false);
    navigate(`/contacts/${id}/show`);
  };
  const activateCompany = (id: string | number) => {
    setOpen(false);
    navigate(`/companies/${id}/show`);
  };
  const activateDeal = (id: string | number) => {
    setOpen(false);
    navigate(`/deals/${id}/show`);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open global search"
        className="inline-flex items-center gap-2 rounded-md border border-input bg-background px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground mr-2"
      >
        <Search className="size-4" aria-hidden="true" />
        <span className="hidden sm:inline">Search</span>
        <kbd className="pointer-events-none ml-1 hidden select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-flex">
          {isMac ? "⌘K" : "Ctrl K"}
        </kbd>
      </button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Global search"
        description="Search contacts, companies, and deals"
        shouldFilter={false}
      >
        <CommandInput
          placeholder="Search contacts, companies, deals…"
          value={query}
          onValueChange={setQuery}
          aria-label="Search"
        />
        <CommandList>
          {!hasMinQuery && (
            <div
              role="presentation"
              className="px-3 py-6 text-center text-sm text-muted-foreground"
            >
              Type at least 2 characters to search.
            </div>
          )}

          {hasMinQuery && hasError && (
            <div
              role="status"
              className="mx-2 my-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              Some results failed to load.
            </div>
          )}

          {hasMinQuery && isLoading && totalRows === 0 && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center justify-center gap-2 px-3 py-6 text-sm text-muted-foreground"
            >
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Searching…
            </div>
          )}

          {hasMinQuery && allResolved && !hasError && totalRows === 0 && (
            <CommandEmpty asChild>
              <p
                role="status"
                className="px-3 py-6 text-center text-sm text-muted-foreground"
               >
                No results found.
               </p>

            </CommandEmpty>
          )}

          {contactRows.length > 0 && (
            <CommandGroup heading="Contacts">
              {contactRows.map((c: Contact) => {
                const name =
                  `${c.first_name ?? ""} ${c.last_name ?? ""}`.trim();
                const secondary = [c.title, c.company_name]
                  .filter(Boolean)
                  .join(" · ");
                return (
                  <CommandItem
                    key={`contact-${c.id}`}
                    value={`contact-${c.id}`}
                    onSelect={() => activateContact(c.id)}
                    className="group"
                  >
                    <Users
                      className="text-muted-foreground"
                      aria-hidden="true"
                    />
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate">
                        {name || c.email || "(no name)"}
                      </span>
                      {secondary && (
                        <span className="truncate text-xs text-muted-foreground">
                          {secondary}
                        </span>
                      )}
                    </div>
                    <TrailingEnterCue />
                  </CommandItem>
                );
              })}
            </CommandGroup>
          )}

          {companyRows.length > 0 && (
            <CommandGroup heading="Companies">
              {companyRows.map((co: Company) => (
                <CommandItem
                  key={`company-${co.id}`}
                  value={`company-${co.id}`}
                  onSelect={() => activateCompany(co.id)}
                  className="group"
                >
                  <Building
                    className="text-muted-foreground"
                    aria-hidden="true"
                  />
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate">{co.name}</span>
                    {co.sector && (
                      <span className="truncate text-xs text-muted-foreground">
                        {co.sector}
                      </span>
                    )}
                  </div>
                  <TrailingEnterCue />
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {dealRows.length > 0 && (
            <CommandGroup heading="Deals">
              {dealRows.map((d: Deal) => {
                const secondary = [d.stage, d.category]
                  .filter(Boolean)
                  .join(" · ");
                return (
                  <CommandItem
                    key={`deal-${d.id}`}
                    value={`deal-${d.id}`}
                    onSelect={() => activateDeal(d.id)}
                    className="group"
                  >
                    <Briefcase
                      className="text-muted-foreground"
                      aria-hidden="true"
                    />
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate">{d.name}</span>
                      {secondary && (
                        <span className="truncate text-xs text-muted-foreground">
                          {secondary}
                        </span>
                      )}
                    </div>
                    <TrailingEnterCue />
                  </CommandItem>
                );
              })}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
};

const TrailingEnterCue = () => (
  <span
    aria-hidden="true"
    className="ml-auto flex items-center text-muted-foreground opacity-0 group-data-[selected=true]:opacity-100"
  >
    <CornerDownLeft className="size-3" />
  </span>
);

function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

type Contact = {
  id: string | number;
  first_name?: string | null;
  last_name?: string | null;
  email?: string | null;
  title?: string | null;
  company_name?: string | null;
};

type Company = {
  id: string | number;
  name: string;
  sector?: string | null;
};

type Deal = {
  id: string | number;
  name: string;
  stage?: string | null;
  category?: string | null;
};
