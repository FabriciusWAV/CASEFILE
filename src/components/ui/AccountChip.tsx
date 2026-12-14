"use client";

import Link from "next/link";
import { Cloud, CloudOff, HardDrive, UserRound } from "lucide-react";
import { useAuth } from "@/lib/cloud/AuthProvider";
import { useSync } from "@/lib/cloud/CloudSync";

/** Header link to /konto that shows where progress is stored. */
export function AccountChip() {
  const { configured, ready, account } = useAuth();
  const { state } = useSync();
  if (!configured)
    return (
      <span className="flex items-center gap-1.5">
        <HardDrive size={12} /> Lokal lagring
      </span>
    );
  return (
    <Link
      href="/konto"
      data-testid="account-chip"
      className="focus-ring flex items-center gap-1.5 rounded-[4px] border border-ink-700 px-2 py-1 text-ink-300 hover:border-ink-500 hover:text-ink-100"
    >
      {!ready ? (
        <UserRound size={12} />
      ) : account ? (
        state === "error" ? (
          <CloudOff size={12} className="text-signal-400" />
        ) : (
          <Cloud size={12} className="text-ok" />
        )
      ) : (
        <UserRound size={12} />
      )}
      {account ? <span className="max-w-[140px] truncate">{account.name || account.email}</span> : <>Log ind<span className="hidden sm:inline"> · Gem i skyen</span></>}
    </Link>
  );
}
