import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { Icons } from "~/components/icons";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

export function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  const sarchParams = useSearchParams();

  return (
    <div className={cn("pb-8", className)}>
      <div className="sticky top-20 space-y-4 py-4">
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">
            Discover
          </h2>
          <div className="space-y-1">
            <Button
              asChild
              variant="ghost"
              className={cn(
                "h-8 w-full justify-start",
                pathname === "/events" &&
                  "text-primary-500 border-primary-500 bg-muted",
              )}
            >
              <Link href="/events">
                <Icons.browseGrid className="mx-2 h-4 w-4" />
                Browse
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className={cn(
                "h-8 w-full justify-start",
                pathname === "/secondary-market" &&
                  sarchParams.get("fromUser") !== "true" &&
                  "text-primary-500 border-primary-500 bg-muted",
              )}
            >
              <Link href="/secondary-market">
                <Icons.market className="mx-2 h-4 w-4" />
                Secondary Market
              </Link>
            </Button>
          </div>
        </div>
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">
            My Account
          </h2>
          <div className="space-y-1">
            <Button
              asChild
              variant="ghost"
              className={cn(
                "h-8 w-full justify-start",
                pathname === "/my-tickets" &&
                  "text-primary-500 border-primary-500 bg-muted",
              )}
            >
              <Link href="/my-tickets">
                <Icons.ticket className="mx-2 h-4 w-4" />
                Tickets
              </Link>
            </Button>
          </div>
          <div className="space-y-1">
            <Button
              asChild
              variant="ghost"
              className={cn(
                "h-8 w-full justify-start",
                pathname === "/wallet" &&
                  "text-primary-500 border-primary-500 bg-muted",
              )}
            >
              <Link href="/wallet">
                <Icons.wallet className="mx-2 h-4 w-4" />
                Wallet
              </Link>
            </Button>
          </div>
          <div className="space-y-1">
            <Button
              asChild
              variant="ghost"
              className={cn(
                "h-8 w-full justify-start",
                pathname === "/secondary-market" &&
                  sarchParams.has("fromUser") &&
                  sarchParams.get("fromUser") === "true" &&
                  "text-primary-500 border-primary-500 bg-muted",
              )}
            >
              <Link href="/secondary-market?fromUser=true">
                <Icons.TwoCoins className="mx-2 h-4 w-4" />
                My Auctions
              </Link>
            </Button>
          </div>
        </div>
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">
            Partner Program
          </h2>
          <div className="space-y-1">
            <Button
              asChild
              variant="ghost"
              className={cn(
                "h-8 w-full justify-start",
                pathname === "/account" &&
                  "text-primary-500 border-primary-500 bg-muted",
              )}
            >
              <Link href="/account">
                <Icons.creditCard className="mx-2 h-4 w-4" />
                Partner Dashboard
              </Link>
            </Button>
          </div>
          <div className="space-y-1">
            <Button
              asChild
              variant="ghost"
              className={cn(
                "h-8 w-full justify-start",
                pathname === "/account/events" &&
                  "text-primary-500 border-primary-500 bg-muted",
              )}
            >
              <Link href="/account/events">
                <Icons.browseGrid className="mx-2 h-4 w-4" />
                My Events
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
