"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { ExportPanel } from "@/components/export/ExportPanel";
import type { AIStrategy, BusinessBrief, GeneratedSite } from "@/lib/schemas";
import { Button } from "@/components/ui/Button";
import {
  DevicePreview,
  type PreviewDevice,
} from "@/components/preview/DevicePreview";
import { QualityScoreCard } from "@/components/preview/QualityScoreCard";
import { MarketingKit } from "@/components/marketing/MarketingKit";

const BRIEF_STORAGE_KEY = "tokokumaju.businessBrief";
const STRATEGY_STORAGE_KEY = "tokokumaju.aiStrategy";
const GENERATED_SITE_STORAGE_KEY = "tokokumaju.generatedSite";

type RequestState =
  | "idle"
  | "loading"
  | "success"
  | "error"
  | "missing-data";

type ApiErrorResponse = {
  error?: string;
  detail?: string;
  hint?: string;
  model?: string;
  rawText?: string;
};

type InitialPreviewState = {
  brief: BusinessBrief | null;
  strategy: AIStrategy | null;
  site: GeneratedSite | null;
  requestState: RequestState;
};

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function loadInitialPreviewState(): InitialPreviewState {
  try {
    const savedBrief = window.localStorage.getItem(BRIEF_STORAGE_KEY);
    const savedStrategy = window.localStorage.getItem(STRATEGY_STORAGE_KEY);
    const savedSite = window.localStorage.getItem(GENERATED_SITE_STORAGE_KEY);

    if (!savedBrief || !savedStrategy) {
      return {
        brief: null,
        strategy: null,
        site: null,
        requestState: "missing-data",
      };
    }

    const parsedBrief = JSON.parse(savedBrief) as BusinessBrief;
    const parsedStrategy = JSON.parse(savedStrategy) as AIStrategy;

    if (savedSite) {
      const parsedSite = JSON.parse(savedSite) as GeneratedSite;
      return {
        brief: parsedBrief,
        strategy: parsedStrategy,
        site: parsedSite,
        requestState: "success",
      };
    }

    return {
      brief: parsedBrief,
      strategy: parsedStrategy,
      site: null,
      requestState: "idle",
    };
  } catch {
    window.localStorage.removeItem(GENERATED_SITE_STORAGE_KEY);
    return {
      brief: null,
      strategy: null,
      site: null,
      requestState: "missing-data",
    };
  }
}

const deviceLabels: Record<PreviewDevice, string> = {
  mobile: "Mobile",
  tablet: "Tablet",
  desktop: "Desktop",
};

export function PreviewWorkspace() {
  const isClient = useIsClient();

  if (!isClient) {
    return (
      <div className="space-y-8" aria-busy="true">
        <div className="h-64 animate-pulse rounded-[2rem] border border-neutral-200 bg-white" />
      </div>
    );
  }

  return <PreviewWorkspaceContent />;
}

function PreviewWorkspaceContent() {
  const router = useRouter();
  const [initialState] = useState<InitialPreviewState>(() =>
    loadInitialPreviewState()
  );

  const [brief] = useState<BusinessBrief | null>(initialState.brief);
  const [strategy] = useState<AIStrategy | null>(initialState.strategy);
  const [site, setSite] = useState<GeneratedSite | null>(initialState.site);
  const [requestState, setRequestState] = useState<RequestState>(
    initialState.requestState
  );
  const [errorInfo, setErrorInfo] = useState<ApiErrorResponse | null>(null);
  const [device, setDevice] = useState<PreviewDevice>("mobile");

  async function generateSite() {
    if (!brief || !strategy) {
      setRequestState("missing-data");
      return;
    }

    setRequestState("loading");
    setErrorInfo(null);

    try {
      const response = await fetch("/api/generate-site", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          brief,
          strategy,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw data;
      }

      const nextSite = data as GeneratedSite;

      window.localStorage.setItem(
        GENERATED_SITE_STORAGE_KEY,
        JSON.stringify(nextSite)
      );

      setSite(nextSite);
      setRequestState("success");
    } catch (error) {
      const normalizedError =
        typeof error === "object" && error !== null
          ? (error as ApiErrorResponse)
          : {
              error: "Terjadi error yang tidak diketahui.",
              detail: String(error),
            };

      setRequestState("error");
      setErrorInfo(normalizedError);
    }
  }

  function regenerateSite() {
    window.localStorage.removeItem(GENERATED_SITE_STORAGE_KEY);
    setSite(null);
    generateSite();
  }

  function goToStrategy() {
    router.push("/strategy");
  }

  function goToBrief() {
    router.push("/brief");
  }

  if (requestState === "missing-data") {
    return (
      <div className="rounded-[2rem] border border-neutral-200 bg-white p-8 shadow-sm">
        <h2 className="text-3xl font-semibold tracking-tight">
          Data belum lengkap.
        </h2>

        <p className="mt-4 max-w-2xl leading-7 text-neutral-600">
          Halaman preview membutuhkan Smart Brief dan hasil AI Strategist. Data
          yang sudah ada tidak akan dihapus saat kamu kembali.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button type="button" onClick={goToBrief}>
            Isi Smart Brief
          </Button>

          <Button type="button" variant="secondary" onClick={goToStrategy}>
            Ke AI Strategist
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-neutral-200 bg-white p-6 shadow-sm md:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-emerald-700">
              Website Review
            </p>

            <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
              Review hasil website sebelum diekspor.
            </h2>

            <p className="mt-4 max-w-2xl leading-8 text-neutral-600">
              Hasil website dibuat dari brief dan strategi yang sudah tersimpan.
              Kamu bisa kembali ke brief atau strategy tanpa kehilangan
              konfigurasi. Jika error muncul, kemungkinannya sedang High Demand.
              Mohon bersabar.
            </p>
          </div>

          {brief ? (
            <div className="rounded-3xl border border-neutral-200 bg-neutral-50 p-5 lg:w-80">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
                Project aktif
              </p>

              <p className="mt-3 text-xl font-semibold">
                {brief.businessName || "Tanpa nama"}
              </p>

              <p className="mt-2 text-sm leading-6 text-neutral-600">
                {brief.category === "Lainnya"
                  ? brief.customCategory || "Kategori custom"
                  : brief.category}
              </p>

              <p className="mt-4 text-sm leading-6 text-neutral-500">
                Konfigurasi tersimpan otomatis di browser.
              </p>
            </div>
          ) : null}
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button type="button" variant="secondary" onClick={goToStrategy}>
            Kembali ke AI Strategist
          </Button>

          <Button type="button" variant="ghost" onClick={goToBrief}>
            Edit Brief
          </Button>

          {requestState === "idle" ? (
            <Button type="button" onClick={generateSite}>
              Generate Website
            </Button>
          ) : null}

          {requestState === "loading" ? (
            <Button type="button" disabled>
              Membuat website...
            </Button>
          ) : null}

          {requestState === "success" ? (
            <Button type="button" onClick={regenerateSite}>
              Generate Ulang
            </Button>
          ) : null}

          {requestState === "error" ? (
            <Button type="button" onClick={generateSite}>
              Coba Lagi
            </Button>
          ) : null}
        </div>

        {requestState === "error" ? (
          <div
            role="alert"
            className="mt-6 rounded-3xl border border-red-200 bg-red-50 p-5 text-sm leading-7 text-red-800"
          >
            <p className="font-semibold">Generate gagal.</p>

            <p className="mt-2">
              {errorInfo?.error || "Gagal membuat website."}
            </p>

            {errorInfo?.detail ? (
              <div className="mt-4 rounded-2xl bg-white p-4">
                <p className="font-semibold">Detail teknis:</p>
                <p className="mt-2 break-words">{errorInfo.detail}</p>
              </div>
            ) : null}

            {errorInfo?.model ? (
              <p className="mt-4">
                Model aktif:{" "}
                <span className="font-semibold">{errorInfo.model}</span>
              </p>
            ) : null}

            {errorInfo?.hint ? <p className="mt-4">{errorInfo.hint}</p> : null}

            {errorInfo?.rawText ? (
              <details className="mt-4">
                <summary className="cursor-pointer font-semibold">
                  Lihat raw response
                </summary>
                <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap rounded-2xl bg-white p-4 text-xs">
                  {errorInfo.rawText}
                </pre>
              </details>
            ) : null}
          </div>
        ) : null}
      </section>

      {requestState === "loading" ? (
        <div
          role="status"
          aria-label="Sedang membuat website"
          className="grid gap-4 lg:grid-cols-[1fr_360px]"
        >
          <span className="visually-hidden">Sedang membuat website...</span>
          <div className="h-[720px] animate-pulse rounded-[2rem] bg-neutral-200" />
          <div className="h-[360px] animate-pulse rounded-[2rem] bg-neutral-200" />
        </div>
      ) : null}

      {site && brief ? (
        <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            <div className="rounded-[2rem] border border-neutral-200 bg-white p-4 shadow-sm">
              <div
                role="group"
                aria-label="Ukuran layar preview"
                className="flex flex-wrap gap-2"
              >
                {(["mobile", "tablet", "desktop"] as PreviewDevice[]).map(
                  (item) => (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={device === item}
                      onClick={() => setDevice(item)}
                      className={`min-h-11 rounded-full px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                        device === item
                          ? "bg-neutral-950 text-white"
                          : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                      }`}
                    >
                      {deviceLabels[item]}
                    </button>
                  )
                )}
              </div>
            </div>

            <DevicePreview device={device} brief={brief} site={site} />
          </div>

          <div className="space-y-6">
            <QualityScoreCard site={site} />
            <MarketingKit site={site} />
            <ExportPanel brief={brief} site={site} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
