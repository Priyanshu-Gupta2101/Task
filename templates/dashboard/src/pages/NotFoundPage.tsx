import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button-variants";
import { site } from "@/config/site";

export function NotFoundPage() {
  useEffect(() => {
    document.title = `Page not found · ${site.name}`;
  }, []);
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-sm font-semibold text-primary-text">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">
        The page you’re looking for doesn’t exist or has been moved.
      </p>
      <Link to="/" className={buttonVariants({ className: "mt-6" })}>
        <ArrowLeft aria-hidden /> Back to overview
      </Link>
    </div>
  );
}
