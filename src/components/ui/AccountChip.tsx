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
      <span className="flex items-center gap-1.5 whitespace-nowrap" title="Din fremdrift gemmes i denne browser">
        <HardDrive size={12} /> Gemt i browseren
      </span>
    );
  return (
    <Link
      href="/konto"
      data-testid="account-chip"
      aria-label={account ? `Konto: ${account.name || account.email}` : "Log ind eller opret konto (valgfrit)"}
      className="focus-ring flex min-h-10 items-center gap-1.5 rounded-[4px] border border-ink-700 px-3 py-1 whitespace-nowrap text-ink-300 hover:border-ink-500 hover:text-ink-100"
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
