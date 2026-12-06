"use client";

import { UserRound } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import type { SessionUser } from "@/lib/types";
import { cn } from "@/lib/utils";

export function UserAvatar({
  user,
  size = 32,
  className,
}: {
  user: SessionUser;
  size?: number;
  className?: string;
}) {
  const [failedPicture, setFailedPicture] = useState<string | null>(null);
  const picture = user.picture?.trim();
  const showPicture = Boolean(picture && failedPicture !== picture);

  return (
    <span
      role="img"
      aria-label={
        showPicture ? `Foto de perfil de ${user.name}` : "Foto de perfil genérica"
      }
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden border border-border bg-accent-sand text-foreground",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {showPicture && picture ? (
        <Image
          src={picture}
          alt=""
          width={size}
          height={size}
          className="size-full object-cover"
          referrerPolicy="no-referrer"
          onError={() => setFailedPicture(picture)}
        />
      ) : (
        <UserRound
          className="size-[58%]"
          strokeWidth={1.7}
          aria-hidden
        />
      )}
    </span>
  );
}
