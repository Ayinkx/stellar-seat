import { type Metadata } from "next";
import Link from "next/link";

import { buttonVariants } from "~/components/ui/button";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to StellarSeat with your Stellar wallet.",
};

export default function AuthenticationPage() {
  return (
    <div className="container flex min-h-[100vh] flex-col items-center justify-center py-10">
      <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
        <div className="flex flex-col space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
          <p className="text-sm text-muted-foreground">
            StellarSeat uses Stellar wallets instead of email and passwords.
            Connect your wallet to create an account or sign back in.
          </p>
        </div>
        <Link href="/wallet" className={buttonVariants()}>
          Connect a wallet
        </Link>
        <p className="px-8 text-center text-sm text-muted-foreground">
          By continuing, you agree to our{" "}
          <Link
            href="/terms-of-service"
            className="underline underline-offset-4 hover:text-primary"
          >
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy-policy"
            className="underline underline-offset-4 hover:text-primary"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
