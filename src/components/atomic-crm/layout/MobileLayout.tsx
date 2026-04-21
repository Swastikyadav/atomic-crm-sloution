import { Error } from "@/components/admin/error";
import { Notification } from "@/components/admin/notification";
import { Skeleton } from "@/components/ui/skeleton";
import { Suspense, type ReactNode } from "react";
import { ErrorBoundary } from "react-error-boundary";

import { useConfigurationLoader } from "../root/useConfigurationLoader";
import { MobileNavigation } from "./MobileNavigation";
import { GlobalSearch } from "../misc/GlobalSearch";
import { GlobalSearchProvider } from "../misc/GlobalSearchContext";

export const MobileLayout = ({ children }: { children: ReactNode }) => {
  useConfigurationLoader();
  return (
    <GlobalSearchProvider>
      <>
        <GlobalSearch />
        <ErrorBoundary FallbackComponent={Error}>
          <Suspense fallback={<Skeleton className="h-12 w-12 rounded-full" />}>
            {children}
          </Suspense>
        </ErrorBoundary>
        <MobileNavigation />
        <Notification mobileOffset={{ bottom: "72px" }} />
      </>
    </GlobalSearchProvider>
  );
};
