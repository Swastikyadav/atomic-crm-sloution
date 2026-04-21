import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useNavigate } from "react-router";
import { useGetList, useTranslate } from "ra-core";
import { Loader2, X, Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Contact, Company, Deal } from "../types";
import { useGlobalSearchContext } from "./GlobalSearchContext";

interface SearchResult {
  id: string | number;
  type: "contact" | "company" | "deal";
  primaryLabel: string;
  secondaryLabel?: string;
}

const MIN_QUERY_LENGTH = 2;
const RESULTS_PER_RESOURCE = 5;

export const GlobalSearch = () => {
  const { isOpen, close, open } = useGlobalSearchContext();
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const translate = useTranslate();

  // Determine if we should search based on query length
  const shouldSearch = query.length >= MIN_QUERY_LENGTH;

  // Fetch contacts - only when shouldSearch is true
  const {
    data: contactsData = [],
    isLoading: contactsLoading,
    error: contactsError,
  } = useGetList("contacts", {
    pagination: { page: 1, perPage: RESULTS_PER_RESOURCE },
    filter: shouldSearch ? { q: query } : {},
  });

  // Fetch companies - only when shouldSearch is true
  const {
    data: companiesData = [],
    isLoading: companiesLoading,
    error: companiesError,
  } = useGetList("companies", {
    pagination: { page: 1, perPage: RESULTS_PER_RESOURCE },
    filter: shouldSearch ? { q: query } : {},
  });

  // Fetch deals - only when shouldSearch is true
  const {
    data: dealsData = [],
    isLoading: dealsLoading,
    error: dealsError,
  } = useGetList("deals", {
    pagination: { page: 1, perPage: RESULTS_PER_RESOURCE },
    filter: shouldSearch ? { q: query } : {},
  });

  // Transform results into a consistent format
  const allResults = useMemo(() => {
    const results: SearchResult[] = [];

    // Add contacts
    if (Array.isArray(contactsData)) {
      contactsData.forEach((contact: Contact) => {
        results.push({
          id: contact.id,
          type: "contact",
          primaryLabel: `${contact.first_name} ${contact.last_name}`,
          secondaryLabel: [contact.title, contact.company_name]
            .filter(Boolean)
            .join(" • "),
        });
      });
    }

    // Add companies
    if (Array.isArray(companiesData)) {
      companiesData.forEach((company: Company) => {
        results.push({
          id: company.id,
          type: "company",
          primaryLabel: company.name,
        });
      });
    }

    // Add deals
    if (Array.isArray(dealsData)) {
      dealsData.forEach((deal: Deal) => {
        results.push({
          id: deal.id,
          type: "deal",
          primaryLabel: deal.name,
        });
      });
    }

    return results;
  }, [contactsData, companiesData, dealsData]);

  // Group results by type
  const groupedResults = useMemo(() => {
    const groups: Record<string, SearchResult[]> = {
      contact: [],
      company: [],
      deal: [],
    };

    allResults.forEach((result) => {
      if (groups[result.type].length < RESULTS_PER_RESOURCE) {
        groups[result.type].push(result);
      }
    });

    return groups;
  }, [allResults]);

  // Flatten grouped results for navigation
  const flatResults = useMemo(() => {
    const flat: SearchResult[] = [];
    ["contact", "company", "deal"].forEach((type) => {
      flat.push(...groupedResults[type as "contact" | "company" | "deal"]);
    });
    return flat;
  }, [groupedResults]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        open();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  // Handle dialog open - focus input
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 0);
      setHighlightedIndex(0);
    } else {
      setQuery("");
    }
  }, [isOpen]);

  // Handle result activation
  const handleSelectResult = useCallback(
    (result: SearchResult) => {
      const routes: Record<string, string> = {
        contact: `/contacts/${result.id}/show`,
        company: `/companies/${result.id}/show`,
        deal: `/deals/${result.id}/show`,
      };

      close();
      navigate(routes[result.type]);
    },
    [navigate, close],
  );

  // Handle keyboard navigation within dialog
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "Escape":
        close();
        break;
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < flatResults.length - 1 ? prev + 1 : prev,
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
        break;
      case "Enter":
        e.preventDefault();
        if (flatResults[highlightedIndex]) {
          handleSelectResult(flatResults[highlightedIndex]);
        }
        break;
    }
  };

  const isLoading = contactsLoading || companiesLoading || dealsLoading;
  const hasError = contactsError || companiesError || dealsError;
  const hasResults = flatResults.length > 0;

  return (
    <Dialog open={isOpen} onOpenChange={close}>
      <DialogContent
        className="w-full max-w-2xl p-0 gap-0 rounded-lg"
        onEscapeKeyDown={close}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>Global search</DialogTitle>
          <DialogDescription>
            Search contacts, companies, and deals
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col max-h-96">
          {/* Search Input */}
          <div className="flex items-center gap-2 border-b px-4 py-3">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input
              ref={inputRef}
              type="text"
              placeholder="Search contacts, companies, deals…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setHighlightedIndex(0);
              }}
              onKeyDown={handleKeyDown}
              className="border-0 focus-visible:ring-0 focus-visible:outline-none placeholder:text-muted-foreground/70 text-sm"
            />
            {query && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => {
                  setQuery("");
                  setHighlightedIndex(0);
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={close}
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          {/* Results Area */}
          <div className="overflow-y-auto flex-1">
            {!shouldSearch ? (
              <div className="p-8 text-center text-sm text-muted-foreground">
                {translate("ra.search.no_query", {
                  _: "Type at least 2 characters to search",
                })}
              </div>
            ) : isLoading ? (
              <div className="flex items-center justify-center p-8">
                <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
              </div>
            ) : hasError ? (
              <div className="p-8 text-center text-sm text-destructive">
                {translate("ra.page.error", { _: "Error loading results" })}
              </div>
            ) : !hasResults ? (
              <div className="p-8 text-center text-sm text-muted-foreground">
                {translate("ra.search.no_results", {
                  _: "No results found",
                })}
              </div>
            ) : (
              <div className="divide-y">
                {/* Contacts Group */}
                {groupedResults.contact.length > 0 && (
                  <SearchGroup
                    label="Contacts"
                    results={groupedResults.contact}
                    highlightedIndex={highlightedIndex}
                    startIndex={0}
                    onSelect={handleSelectResult}
                    onHover={(index) => setHighlightedIndex(index)}
                  />
                )}

                {/* Companies Group */}
                {groupedResults.company.length > 0 && (
                  <SearchGroup
                    label="Companies"
                    results={groupedResults.company}
                    highlightedIndex={highlightedIndex}
                    startIndex={groupedResults.contact.length}
                    onSelect={handleSelectResult}
                    onHover={(index) => setHighlightedIndex(index)}
                  />
                )}

                {/* Deals Group */}
                {groupedResults.deal.length > 0 && (
                  <SearchGroup
                    label="Deals"
                    results={groupedResults.deal}
                    highlightedIndex={highlightedIndex}
                    startIndex={
                      groupedResults.contact.length +
                      groupedResults.company.length
                    }
                    onSelect={handleSelectResult}
                    onHover={(index) => setHighlightedIndex(index)}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

interface SearchGroupProps {
  label: string;
  results: SearchResult[];
  highlightedIndex: number;
  startIndex: number;
  onSelect: (result: SearchResult) => void;
  onHover: (index: number) => void;
}

const SearchGroup = ({
  label,
  results,
  highlightedIndex,
  startIndex,
  onSelect,
  onHover,
}: SearchGroupProps) => {
  return (
    <div>
      <div className="px-4 py-2 bg-muted/30 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        {label}
      </div>
      <div role="listbox">
        {results.map((result, index) => {
          const absoluteIndex = startIndex + index;
          const isHighlighted = highlightedIndex === absoluteIndex;

          return (
            <button
              key={`${result.type}-${result.id}`}
              role="option"
              aria-selected={isHighlighted}
              className={cn(
                "w-full px-4 py-3 text-left text-sm transition-colors flex items-center gap-3",
                isHighlighted
                  ? "bg-accent text-accent-foreground"
                  : "hover:bg-muted/50",
              )}
              onClick={() => onSelect(result)}
              onMouseEnter={() => onHover(absoluteIndex)}
            >
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">
                  {result.primaryLabel}
                </div>
                {result.secondaryLabel && (
                  <div className="text-xs text-muted-foreground truncate">
                    {result.secondaryLabel}
                  </div>
                )}
              </div>
              {isHighlighted && (
                <div className="text-xs text-muted-foreground ml-2 flex-shrink-0">
                  ↵
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default GlobalSearch;
