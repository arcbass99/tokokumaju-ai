"use client";

import { useEffect, useRef, useState } from "react";
import type { GeneratedSite } from "@/lib/schemas";
import { Button } from "@/components/ui/Button";

type MarketingKitProps = {
  site: GeneratedSite;
};

export function MarketingKit({ site }: MarketingKitProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  async function copyText(id: string, label: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setStatusMessage(`${label} disalin ke clipboard.`);

      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }

      resetTimerRef.current = setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch {
      setStatusMessage(`Gagal menyalin ${label}. Coba salin secara manual.`);
    }
  }

  return (
    <div className="rounded-[2rem] border border-neutral-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-emerald-700">
        Marketing Kit
      </p>

      <h2 className="mt-3 text-2xl font-semibold tracking-tight">
        Materi promosi siap pakai
      </h2>

      <p role="status" aria-live="polite" className="visually-hidden">
        {statusMessage}
      </p>

      <div className="mt-6 grid gap-4">
        <CopyBlock
          id="whatsapp-broadcast"
          title="WhatsApp Broadcast"
          text={site.marketingCopy.whatsappBroadcast}
          copied={copiedId === "whatsapp-broadcast"}
          onCopy={(text) =>
            copyText("whatsapp-broadcast", "WhatsApp Broadcast", text)
          }
        />

        <CopyBlock
          id="instagram-caption"
          title="Caption Instagram"
          text={site.marketingCopy.instagramCaption}
          copied={copiedId === "instagram-caption"}
          onCopy={(text) =>
            copyText("instagram-caption", "Caption Instagram", text)
          }
        />

        <CopyBlock
          id="instagram-bio"
          title="Bio Instagram"
          text={site.marketingCopy.instagramBio}
          copied={copiedId === "instagram-bio"}
          onCopy={(text) => copyText("instagram-bio", "Bio Instagram", text)}
        />

        <CopyBlock
          id="google-business"
          title="Deskripsi Google Business Profile"
          text={site.marketingCopy.googleBusinessDescription}
          copied={copiedId === "google-business"}
          onCopy={(text) =>
            copyText(
              "google-business",
              "Deskripsi Google Business Profile",
              text
            )
          }
        />

        {site.marketingCopy.alternativeTaglines.length > 0 ? (
          <ListBlock
            id="alt-taglines"
            title="Alternatif Tagline"
            items={site.marketingCopy.alternativeTaglines}
            copied={copiedId === "alt-taglines"}
            onCopy={(text) =>
              copyText("alt-taglines", "Alternatif Tagline", text)
            }
          />
        ) : null}

        {site.marketingCopy.alternativeCTAs.length > 0 ? (
          <ListBlock
            id="alt-ctas"
            title="Alternatif CTA"
            items={site.marketingCopy.alternativeCTAs}
            copied={copiedId === "alt-ctas"}
            onCopy={(text) => copyText("alt-ctas", "Alternatif CTA", text)}
          />
        ) : null}
      </div>
    </div>
  );
}

function CopyBlock({
  title,
  text,
  copied,
  onCopy,
}: {
  id: string;
  title: string;
  text: string;
  copied: boolean;
  onCopy: (text: string) => Promise<void>;
}) {
  return (
    <div className="rounded-3xl border border-neutral-200 bg-neutral-50 p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="font-semibold">{title}</h3>

        <Button
          type="button"
          variant="secondary"
          aria-label={copied ? `${title} tersalin` : `Copy ${title}`}
          onClick={() => onCopy(text)}
        >
          {copied ? "Tersalin ✓" : "Copy"}
        </Button>
      </div>

      <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-neutral-700">
        {text}
      </p>
    </div>
  );
}

function ListBlock({
  title,
  items,
  copied,
  onCopy,
}: {
  id: string;
  title: string;
  items: string[];
  copied: boolean;
  onCopy: (text: string) => Promise<void>;
}) {
  return (
    <div className="rounded-3xl border border-neutral-200 bg-neutral-50 p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="font-semibold">{title}</h3>

        <Button
          type="button"
          variant="secondary"
          aria-label={copied ? `${title} tersalin` : `Copy semua ${title}`}
          onClick={() => onCopy(items.join("\n"))}
        >
          {copied ? "Tersalin ✓" : "Copy Semua"}
        </Button>
      </div>

      <ul className="mt-4 space-y-2 text-sm leading-7 text-neutral-700">
        {items.map((item, index) => (
          <li key={`${item}-${index}`}>• {item}</li>
        ))}
      </ul>
    </div>
  );
}
