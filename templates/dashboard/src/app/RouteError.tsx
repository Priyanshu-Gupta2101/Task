import { isRouteErrorResponse, useRouteError } from "react-router";
import { Spinner } from "@/components/ui/spinner";
import { ErrorState } from "@/components/ui/states";

/** Last-resort boundary for render errors inside routes. */
export function RouteError() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "Unknown error";
  return (
    <div className="flex min-h-dvh items-center justify-center p-6">
      <ErrorState
        title="Something went wrong"
        description={message}
        onRetry={() => window.location.reload()}
      />
    </div>
  );
}

/** Shown while the first lazy route chunk loads. */
export function FullPageSpinner() {
  return (
    <div className="flex min-h-dvh items-center justify-center text-muted-foreground">
      <Spinner label="Loading" />
    </div>
  );
}
