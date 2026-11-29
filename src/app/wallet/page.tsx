"use client";
import React, { useEffect, useState } from "react";
import { useWallet } from "~/hooks/useWallet";
import { Icons } from "~/components/icons";

import Link from "next/link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "~/components/ui/card";
import {
  cn,
  copyToClipboard,
  generateQrCode,
  getXLMBalanceFromAccount,
  shortStellarAddress,
} from "~/lib/utils";
import { api } from "~/trpc/react";
import dayjs from "dayjs";
import { Separator } from "~/components/ui/separator";
import { type Horizon } from "@stellar/stellar-sdk";
import Image from "next/image";
import { ConnectWallet } from "~/app/wallet/connect/connect-component";
import WalletSkeleton from "~/app/wallet/components/wallet-skeleton";
import { Button } from "~/components/ui/button";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CopyIcon,
  RefreshCwIcon,
  ScanIcon,
} from "lucide-react";

export default function Component() {
  const { publicKey, account, isLoading, hasFreighter, isFreighterAllowed } =
    useWallet();
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    // Set a timeout to remove the loading spinner after 3 seconds (3000 milliseconds)
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 500);

    // Cleanup the timeout if the component is unmounted
    return () => clearTimeout(timeout);
  }, []);

  const recentOperations = api.stellarAccountRouter.operations.useQuery(
    {
      id: publicKey!,
      limit: 25,
    },
    { enabled: !!publicKey },
  );

  if (isLoading || loading) {
    return <WalletSkeleton />;
  }

  if (!hasFreighter || !isFreighterAllowed || !publicKey) {
    return <ConnectWallet />;
  }

  const xlmBalance = account?.balances
    ? getXLMBalanceFromAccount(account.balances)
    : 0;
  const nonNativeAssets = account?.balances?.filter(
    (b) =>
      b.asset_type === "credit_alphanum4" ||
      b.asset_type === "credit_alphanum12",
  ) as Horizon.HorizonApi.BalanceLineAsset<"credit_alphanum12">[] | undefined;
  return (
    <div className="flex min-h-screen items-center justify-center bg-transparent p-4">
      <Card className="w-full max-w-md bg-white/90 backdrop-blur-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-center text-2xl font-bold">
            Stellar Wallet
          </CardTitle>
          <Button
            disabled
            variant="ghost"
            size="icon"
            className="absolute right-2 top-2"
            aria-label="Scan QR Code"
          >
            <ScanIcon className="h-5 w-5" />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="mb-6 text-center">
            <p className="mb-1 text-sm text-gray-500">Your Balance</p>
            <h2 className="text-4xl font-bold">{xlmBalance} XLM</h2>
          </div>
          <div className="mb-6 flex justify-between">
            <Button
              disabled
              title="Coming soon"
              variant="outline"
              className="w-[48%]"
            >
              <ArrowUpIcon className="mr-2 h-4 w-4" /> Send
            </Button>
            <Button
              onClick={() => setShowQR(!showQR)}
              variant="outline"
              className="w-[48%]"
            >
              {!showQR && <ArrowDownIcon className="mr-2 h-4 w-4" />}
              {showQR ? "Hide QR" : "Receive"}
            </Button>
          </div>
          {showQR && (
            <div className="flex w-full items-center justify-center rounded-t-md bg-gray-100 p-4">
              <Image
                src={generateQrCode(publicKey ?? "")}
                width="250"
                height="250"
                alt="QR Code"
                className="rounded-md"
                style={{ aspectRatio: "200/200", objectFit: "cover" }}
              />
            </div>
          )}
          <div
            className={cn(
              "mb-6 flex items-center justify-between rounded-b-md bg-gray-100 p-3",
              !showQR && "rounded-t-md",
            )}
          >
            <span className="text-sm text-gray-600">
              {shortStellarAddress(publicKey ?? "")}
            </span>
            <Button
              onClick={() => copyToClipboard(publicKey)}
              variant="ghost"
              size="icon"
            >
              <CopyIcon className="h-4 w-4" />
            </Button>
          </div>
          <div className="mb-6">
            <h3 className="mb-2 font-semibold">Your Assets</h3>
            <ul className="space-y-2">
              {nonNativeAssets?.map((asset) => (
                <li
                  key={`${asset.asset_code}-${asset.asset_issuer}`}
                  className="flex items-center justify-between rounded-md bg-gray-50 p-2"
                >
                  <div className="flex items-center">
                    <div>
                      <p className="font-medium">{asset.asset_code}</p>
                      <p className="text-sm text-gray-500">
                        {shortStellarAddress(asset.asset_issuer)}
                      </p>
                    </div>
                  </div>
                  <span className="font-medium">{Number(asset.balance)}</span>
                </li>
              ))}
              {!nonNativeAssets?.length && (
                <li className="rounded-md bg-gray-50 p-2 text-sm text-muted-foreground">
                  No assets yet
                </li>
              )}
            </ul>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-semibold">Recent Transactions</h3>
              <Button
                onClick={() => {
                  void recentOperations.refetch();
                }}
                variant="ghost"
                size="icon"
              >
                <RefreshCwIcon className="h-4 w-4" />
              </Button>
            </div>
            <ul className="space-y-2">
              {recentOperations.data?.map((op) => (
                <li
                  key={op.id}
                  className="flex items-center justify-between rounded-md bg-gray-50 p-2"
                >
                  <div className="flex w-full items-center justify-center">
                    <div className="flex w-full items-center gap-2">
                      <Icons.StellarIcon width={15} height={15} />
                      <span className="flex-grow text-sm">
                        {op.label}
                        <div className="ml-0.5 w-full">
                          {op.desc.split(",").map((d, i) => (
                            <div
                              key={i}
                              className="text-xs text-muted-foreground"
                            >
                              {d}
                            </div>
                          ))}
                        </div>
                      </span>
                    </div>

                    <div className="flex-end w-40 items-end justify-end text-right">
                      <span className={`mr-1 text-right text-xs font-medium`}>
                        {dayjs(op.created_at).format("MMM D")}
                      </span>
                      <span
                        className={`text-right text-xs font-normal text-muted-foreground`}
                      >
                        {dayjs(op.created_at).format("HH:mm")}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
              {!recentOperations.data?.length && (
                <li className="rounded-md bg-gray-50 p-2 text-sm text-muted-foreground">
                  No recent transactions
                </li>
              )}
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
