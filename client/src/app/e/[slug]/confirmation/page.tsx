"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { CalendarCheck2, Check, Ticket } from "lucide-react";
import { EventPageLoading } from "@/components/events/events-workspace";
import type { RegistrationReceipt } from "@/services/platform.service";

function isReceipt(value: unknown): value is RegistrationReceipt {
  if (!value || typeof value !== "object") return false;
  const receipt = value as Record<string, unknown>;
  const ticket = receipt.ticketCategory;
  return (
    typeof receipt.id === "string" &&
    typeof receipt.attendeeName === "string" &&
    typeof receipt.attendeeEmail === "string" &&
    typeof receipt.eventTitle === "string" &&
    typeof receipt.createdAt === "string" &&
    Boolean(ticket) &&
    typeof ticket === "object" &&
    typeof (ticket as Record<string, unknown>).name === "string"
  );
}

export default function RegistrationConfirmationPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [receipt, setReceipt] = useState<RegistrationReceipt | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem(`kauthik-registration-${slug}`);
    if (!stored) {
      router.replace(`/e/${encodeURIComponent(slug)}`);
      return;
    }
    try {
      const parsed: unknown = JSON.parse(stored);
      if (!isReceipt(parsed)) throw new Error("Invalid registration receipt");
      setReceipt(parsed);
    } catch {
      sessionStorage.removeItem(`kauthik-registration-${slug}`);
      router.replace(`/e/${encodeURIComponent(slug)}`);
    }
  }, [router, slug]);

  if (!receipt) return <EventPageLoading label="Preparing confirmation..." />;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F0E8] px-4 py-10 text-[#172B3A]">
      <article className="w-full max-w-xl rounded-3xl border border-[#172B3A]/10 bg-white p-6 text-center shadow-sm sm:p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <Check size={30} strokeWidth={2.5} />
        </span>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-[#a9482c]">
          Registration confirmed
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          You’re on the list, {receipt.attendeeName.split(" ")[0]}.
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#78838A]">
          Your registration for{" "}
          <span className="font-semibold text-[#172B3A]">
            {receipt.eventTitle}
          </span>{" "}
          is complete. Keep this registration ID for your records.
        </p>

        <div className="mt-7 rounded-2xl bg-[#F5F0E8] p-5 text-left">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#a9482c]">
              <Ticket size={19} />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#78838A]">
                Ticket
              </p>
              <p className="mt-0.5 font-bold">{receipt.ticketCategory.name}</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 border-t border-[#172B3A]/10 pt-4 sm:grid-cols-2">
            <ReceiptDetail label="Registration ID">
              <span className="break-all font-mono text-xs">{receipt.id}</span>
            </ReceiptDetail>
            <ReceiptDetail label="Registered">
              <span className="inline-flex items-center gap-1">
                <CalendarCheck2 size={14} />
                {new Date(receipt.createdAt).toLocaleString()}
              </span>
            </ReceiptDetail>
            <ReceiptDetail label="Confirmation sent to">
              <span className="break-all">{receipt.attendeeEmail}</span>
            </ReceiptDetail>
          </div>
        </div>

        <p className="mt-5 text-left text-xs leading-5 text-[#78838A]">
          This confirmation is saved in this browser tab. Save the registration
          ID above before closing it.
        </p>
        <Link
          href={`/e/${encodeURIComponent(slug)}`}
          className="mt-7 inline-flex rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#243e50]"
        >
          Return to event
        </Link>
      </article>
    </main>
  );
}

function ReceiptDetail({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-wider text-[#78838A]">
        {label}
      </p>
      <div className="mt-1 text-sm font-semibold text-[#172B3A]">{children}</div>
    </div>
  );
}
