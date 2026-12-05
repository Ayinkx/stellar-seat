"use client";

import { CorbadoProvider } from "@corbado/react";
import { env } from "~/env";

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <CorbadoProvider
      projectId={env.NEXT_PUBLIC_CORBADO_PROJECT_ID}
      setShortSessionCookie
      // add more config options here (styling, language, etc.)
    >
      {children}
      {/*All children go here*/}
    </CorbadoProvider>
  );
};

export default Layout;
