"use client";

import { useEffect } from "react";
import { useCorbado } from "@corbado/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import StellarWallet from "~/app/passkey/components/stellar-wallet";
import { Button } from "~/components/ui/button";
import TelegramMock from "~/app/passkey/components/telegram-mock";

const ProfilePage: React.FC = () => {
  const { loading, isAuthenticated, user, logout } = useCorbado();
  const router = useRouter();

  const signedOut = !loading && (!isAuthenticated || !user);

  useEffect(() => {
    if (signedOut) router.replace("/passkey/signin");
  }, [signedOut, router]);

  if (loading) {
    return <div>Loading…</div>;
  }

  if (signedOut) {
    return null;
  }

  const onLogout = () => {
    void logout();
    router.push("/passkey/signin");
  };

  // if (!user) {
  //   return <Link href="passkey/signin">Sign in</Link>;
  // }

  return (
    <div>
      <StellarWallet />
      {/*<TelegramMock />*/}
    </div>
  );
};

export default ProfilePage;
