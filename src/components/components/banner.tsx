"use client";

import React, { type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";

type BannerProps = {
  title: string;
  content: ReactNode;
  buttonText: string;
  defaultOpen?: boolean;
  footer?: ReactNode;
  actions?: ReactNode;
  TitleIcon?: ReactNode;
  className?: string;
};

const Banner: React.FC<BannerProps> = ({
  defaultOpen,
  title,
  content,
  footer,
  buttonText,
  actions,
  TitleIcon,
  className,
}) => {
  const [showBanner, setShowBanner] = React.useState<boolean>(!!defaultOpen);

  if (!showBanner) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        `fixed bottom-5 z-50 mx-5 flex flex-col space-y-3 rounded-lg border border-gray-200 bg-white p-6 shadow-lg sm:left-5 sm:mx-auto sm:max-w-sm`,
        className,
      )}
    >
      <div className="flex flex-row justify-between pb-2 text-lg font-semibold">
        <h3 className="flex flex-row items-center justify-start gap-1">
          {title}
          {TitleIcon}
        </h3>
        <button type="button" aria-label="Dismiss" onClick={() => setShowBanner(false)}>
          <X className="h-5 w-5" />
        </button>
      </div>
      {content}
      <div className="mt-2 flex space-x-5">
        <Button
          onClick={() => {
            setShowBanner(false);
          }}
          variant="ghost"
          className="mt-4 w-full rounded-md border border-gray-300 bg-black p-2 text-sm font-medium text-gray-500 text-white transition-all hover:border-gray-700 hover:text-gray-600"
        >
          {buttonText}
        </Button>
        {actions}
      </div>
      {footer}
    </div>
  );
};

export default Banner;
