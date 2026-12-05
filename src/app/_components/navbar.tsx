"use client";
import React from "react";
import Logo from "~/app/_components/logo";
import { MainNav } from "~/app/account/components/main-nav";
import { Icons } from "~/components/icons";
import Image from "next/image";
import { shortStellarAddress } from "~/lib/utils";
import { Badge } from "~/components/ui/badge";
import { useWallet } from "~/hooks/useWallet";
import { Button } from "~/components/ui/button";
import Link from "next/link";
import { Menu } from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "~/components/ui/sheet";

const sections = [
  { name: "Events", href: "/events" },
  { name: "Wallet", href: "/wallet" },
  { name: "Pricing", href: "/pricing" },
];

const mobileSections = [
  ...sections,
  { name: "My Tickets", href: "/my-tickets" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const { publicKey, network, isLoading } = useWallet();

  return (
    <div className="border-b sm:sticky sm:top-0">
      <div className="flex h-16 items-center justify-between bg-white px-4 sm:hidden">
        <Logo />
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle>Menu</SheetTitle>
            </SheetHeader>
            <nav className="mt-6 flex flex-col gap-4">
              {mobileSections.map((section) => (
                <SheetClose asChild key={section.name}>
                  <Link
                    href={section.href}
                    className="text-base font-medium hover:text-primary"
                  >
                    {section.name}
                  </Link>
                </SheetClose>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
      <div className="z-50 hidden h-16 items-center bg-white px-4 opacity-95 sm:flex">
        <Logo />
        <MainNav className="mx-6" sections={sections} />
        <div className="ml-auto flex items-center space-x-4">
          {isLoading ? (
            <Icons.spinner className="animate-spin" />
          ) : (
            <span className="flex flex-row items-center gap-1 font-semibold">
              {publicKey && (
                <Image
                  width={20}
                  height={20}
                  src={"/icons/stellar-xlm-logo.svg"}
                  alt={"Stellar XLM icon"}
                />
              )}
              {publicKey ? (
                shortStellarAddress(publicKey)
              ) : (
                <Link href="/wallet" className="flex items-center">
                  <Button className="group border-[1px] border-black bg-black px-4 pr-8 text-sm text-white hover:bg-white hover:text-black">
                    Connect wallet
                    <Icons.expandingArrow className="" />
                  </Button>
                </Link>
              )}
              {publicKey && network && (
                <Badge className="ml-2 border-0 bg-gradient-to-br from-black to-gray-400 py-0.5 text-xs">
                  {network}
                </Badge>
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
