"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  businessCategories,
  colorPaletteOptions,
  copyToneOptions,
  paymentMethodOptions,
  targetGoalOptions,
  visualVibeOptions,
} from "@/data/categories";
import type {
  BusinessBrief,
  ColorPalette,
  CopyTone,
  TargetGoal,
  VisualVibe,
} from "@/lib/schemas";
import {
  normalizeIndonesianWhatsApp,
  validateBusinessBrief,
} from "@/lib/validators";
import { Button } from "@/components/ui/Button";
import {
  FieldWrapper,
  Select,
  Textarea,
  TextInput,
} from "@/components/ui/Field";
import { BriefProgress } from "@/components/brief/BriefProgress";
import { BriefSummary } from "@/components/brief/BriefSummary";

const steps = [
  "Identitas",
  "Produk",
  "Kontak",
  "Tujuan",
  "Gaya",
  "Ringkasan",
];

const stepErrorFields: (keyof BusinessBrief)[][] = [
  ["businessName", "category", "customCategory"],
  ["featuredProducts"],
  ["whatsapp", "mapsUrl"],
  [],
  ["customVibe"],
  [],
];

const BRIEF_STORAGE_KEY = "tokokumaju.businessBrief";
const STRATEGY_STORAGE_KEY = "tokokumaju.aiStrategy";
const GENERATED_SITE_STORAGE_KEY = "tokokumaju.generatedSite";

const initialBrief: BusinessBrief = {
  businessName: "",
  category: "",
  customCategory: "",
  slogan: "",

  featuredProducts: "",
  priceRange: "",
  productStrengths: "",
  reasonToChoose: "",

  whatsapp: "",
  mapsUrl: "",
  operatingHours: "",
  paymentMethods: [],

  socialLinks: [{ platform: "", value: "" }],

  targetGoal: "whatsapp",
  visualVibe: "warm_friendly",
  customVibe: "",
  colorPalette: "warm_terracotta",
  copyTone: "casual_persuasive",

  extraNotes: "",
};

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function loadSavedBrief(): BusinessBrief {
  try {
    const savedBrief = window.localStorage.getItem(BRIEF_STORAGE_KEY);
    if (!savedBrief) return initialBrief;

    const parsedBrief = JSON.parse(savedBrief) as Partial<BusinessBrief>;
    return {
      ...initialBrief,
      ...parsedBrief,
      paymentMethods: Array.isArray(parsedBrief.paymentMethods)
        ? parsedBrief.paymentMethods
        : [],
      socialLinks:
        Array.isArray(parsedBrief.socialLinks) &&
        parsedBrief.socialLinks.length > 0
          ? parsedBrief.socialLinks
          : [{ platform: "", value: "" }],
    };
  } catch {
    window.localStorage.removeItem(BRIEF_STORAGE_KEY);
    return initialBrief;
  }
}

export function BusinessBriefForm() {
  const isClient = useIsClient();

  if (!isClient) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="h-18 animate-pulse rounded-3xl border border-neutral-200 bg-white" />
        <div className="h-[480px] animate-pulse rounded-[2rem] border border-neutral-200 bg-white" />
      </div>
    );
  }

  return <BusinessBriefFormContent />;
}

function BusinessBriefFormContent() {
  const router = useRouter();
  const clearDialogRef = useRef<HTMLDialogElement>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const backdropPressStartedOutsideRef = useRef(false);

  const [brief, setBrief] = useState<BusinessBrief>(() => loadSavedBrief());
  const [currentStep, setCurrentStep] = useState(0);
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
  const [touchedFields, setTouchedFields] = useState<
    Partial<Record<keyof BusinessBrief, boolean>>
  >({});

  const errors = validateBusinessBrief(brief);
  const hasBlockingErrors = Object.keys(errors).length > 0;

  const visibleErrors: Partial<Record<keyof BusinessBrief, string>> = {};
  for (const [key, message] of Object.entries(errors) as [
    keyof BusinessBrief,
    string,
  ][]) {
    if (hasTriedSubmit || touchedFields[key]) {
      visibleErrors[key] = message;
    }
  }

  const stepErrors = stepErrorFields.map((fields) =>
    hasTriedSubmit ? fields.some((field) => Boolean(errors[field])) : false
  );

  function persistBriefEdit(nextBrief: BusinessBrief) {
    window.localStorage.setItem(BRIEF_STORAGE_KEY, JSON.stringify(nextBrief));
    window.localStorage.removeItem(STRATEGY_STORAGE_KEY);
    window.localStorage.removeItem(GENERATED_SITE_STORAGE_KEY);
  }

  function updateBrief<T extends keyof BusinessBrief>(
    key: T,
    value: BusinessBrief[T]
  ) {
    setBrief((current) => {
      const next = {
        ...current,
        [key]: value,
      };
      persistBriefEdit(next);
      return next;
    });
  }

  function markTouched(key: keyof BusinessBrief) {
    setTouchedFields((current) =>
      current[key] ? current : { ...current, [key]: true }
    );
  }

  function togglePaymentMethod(method: string) {
    setBrief((current) => {
      const exists = current.paymentMethods.includes(method);
      const next = {
        ...current,
        paymentMethods: exists
          ? current.paymentMethods.filter((item) => item !== method)
          : [...current.paymentMethods, method],
      };
      persistBriefEdit(next);
      return next;
    });
  }

  function updateSocialLink(
    index: number,
    key: "platform" | "value",
    value: string
  ) {
    setBrief((current) => {
      const nextLinks = [...current.socialLinks];
      nextLinks[index] = { ...nextLinks[index], [key]: value };
      const next = { ...current, socialLinks: nextLinks };
      persistBriefEdit(next);
      return next;
    });
  }

  function addSocialLink() {
    setBrief((current) => {
      const next = {
        ...current,
        socialLinks: [...current.socialLinks, { platform: "", value: "" }],
      };
      persistBriefEdit(next);
      return next;
    });
  }

  function removeSocialLink(index: number) {
    setBrief((current) => {
      const next = {
        ...current,
        socialLinks:
          current.socialLinks.length <= 1
            ? [{ platform: "", value: "" }]
            : current.socialLinks.filter((_, itemIndex) => itemIndex !== index),
      };
      persistBriefEdit(next);
      return next;
    });
  }

  function switchToStep(nextStep: number) {
    setCurrentStep(nextStep);
    requestAnimationFrame(() => {
      stepHeadingRef.current?.focus();
    });
  }

  function goNext() {
    if (currentStep < steps.length - 1) {
      switchToStep(currentStep + 1);
    }
  }

  function goBack() {
    if (currentStep === 0) {
      router.push("/");
      return;
    }

    switchToStep(currentStep - 1);
  }

  function openClearDialog() {
    clearDialogRef.current?.showModal();
  }

  function handleClearDialogClose() {
    const dialog = clearDialogRef.current;
    if (!dialog) return;

    const action = dialog.returnValue;
    dialog.returnValue = "";

    if (action !== "confirm") return;

    window.localStorage.removeItem(BRIEF_STORAGE_KEY);
    window.localStorage.removeItem(STRATEGY_STORAGE_KEY);
    window.localStorage.removeItem(GENERATED_SITE_STORAGE_KEY);
    setBrief(initialBrief);
    setTouchedFields({});
    setHasTriedSubmit(false);
    switchToStep(0);
  }

  function isPointerOutsideDialog(
    clientX: number,
    clientY: number,
    dialog: HTMLDialogElement
  ) {
    const rect = dialog.getBoundingClientRect();
    return (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    );
  }

  function handleDialogPointerDown(
    event: React.PointerEvent<HTMLDialogElement>
  ) {
    const dialog = clearDialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    backdropPressStartedOutsideRef.current = isPointerOutsideDialog(
      event.clientX,
      event.clientY,
      dialog
    );
  }

  function handleDialogPointerUp(
    event: React.PointerEvent<HTMLDialogElement>
  ) {
    const dialog = clearDialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    if (
      backdropPressStartedOutsideRef.current &&
      isPointerOutsideDialog(event.clientX, event.clientY, dialog)
    ) {
      dialog.close("cancel");
    }
    backdropPressStartedOutsideRef.current = false;
  }

  function handlePrepareStrategy() {
    setHasTriedSubmit(true);

    if (hasBlockingErrors) {
      const firstErrorStepIndex = stepErrorFields.findIndex((fields) =>
        fields.some((field) => Boolean(errors[field]))
      );
      const targetStep = firstErrorStepIndex >= 0 ? firstErrorStepIndex : 0;
      const firstErrorField = stepErrorFields[targetStep]?.find((field) =>
        Boolean(errors[field])
      );

      setCurrentStep(targetStep);

      requestAnimationFrame(() => {
        if (firstErrorField && formRef.current) {
          const invalidElement = formRef.current.querySelector<HTMLElement>(
            `[name="${firstErrorField}"]`
          );
          if (invalidElement) {
            invalidElement.focus();
            return;
          }
        }
        stepHeadingRef.current?.focus();
      });
      return;
    }

    const normalizedBrief: BusinessBrief = {
      ...brief,
      businessName: brief.businessName.trim(),
      category: brief.category.trim(),
      customCategory: brief.customCategory?.trim(),
      slogan: brief.slogan?.trim(),
      featuredProducts: brief.featuredProducts.trim(),
      priceRange: brief.priceRange?.trim(),
      productStrengths: brief.productStrengths?.trim(),
      reasonToChoose: brief.reasonToChoose?.trim(),
      whatsapp: normalizeIndonesianWhatsApp(brief.whatsapp),
      mapsUrl: brief.mapsUrl?.trim(),
      operatingHours: brief.operatingHours?.trim(),
      extraNotes: brief.extraNotes?.trim(),
      socialLinks: brief.socialLinks
        .map((item) => ({
          platform: item.platform.trim(),
          value: item.value.trim(),
        }))
        .filter((item) => item.platform || item.value),
    };

    window.localStorage.setItem(
      BRIEF_STORAGE_KEY,
      JSON.stringify(normalizedBrief)
    );

    router.push("/strategy");
  }

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (currentStep < steps.length - 1) {
      goNext();
    } else {
      handlePrepareStrategy();
    }
  }

  return (
    <div className="space-y-6">
      <BriefProgress
        steps={steps}
        currentStep={currentStep}
        stepErrors={stepErrors}
        onStepSelect={switchToStep}
      />

      <form
        ref={formRef}
        onSubmit={handleFormSubmit}
        noValidate
        aria-label="Form Smart Brief Usaha"
        className="rounded-[2rem] border border-neutral-200 bg-white p-6 shadow-sm md:p-8"
      >
        {currentStep === 0 ? (
          <StepIdentity
            brief={brief}
            errors={visibleErrors}
            updateBrief={updateBrief}
            markTouched={markTouched}
            headingRef={stepHeadingRef}
          />
        ) : null}

        {currentStep === 1 ? (
          <StepProducts
            brief={brief}
            errors={visibleErrors}
            updateBrief={updateBrief}
            markTouched={markTouched}
            headingRef={stepHeadingRef}
          />
        ) : null}

        {currentStep === 2 ? (
          <StepContact
            brief={brief}
            errors={visibleErrors}
            updateBrief={updateBrief}
            markTouched={markTouched}
            headingRef={stepHeadingRef}
            togglePaymentMethod={togglePaymentMethod}
            updateSocialLink={updateSocialLink}
            addSocialLink={addSocialLink}
            removeSocialLink={removeSocialLink}
          />
        ) : null}

        {currentStep === 3 ? (
          <StepGoal
            brief={brief}
            errors={visibleErrors}
            updateBrief={updateBrief}
            markTouched={markTouched}
            headingRef={stepHeadingRef}
          />
        ) : null}

        {currentStep === 4 ? (
          <StepStyle
            brief={brief}
            errors={visibleErrors}
            updateBrief={updateBrief}
            markTouched={markTouched}
            headingRef={stepHeadingRef}
          />
        ) : null}

        {currentStep === 5 ? (
          <BriefSummary brief={brief} headingRef={stepHeadingRef} />
        ) : null}

        <div className="mt-8 flex flex-col gap-3 border-t border-neutral-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button type="button" variant="secondary" onClick={goBack}>
              {currentStep === 0 ? "Kembali ke Beranda" : "Kembali"}
            </Button>

            <Button type="button" variant="ghost" onClick={openClearDialog}>
              Kosongkan Brief
            </Button>
          </div>

          {currentStep < steps.length - 1 ? (
            <Button type="submit">Lanjut</Button>
          ) : (
            <Button type="submit">Lanjut ke AI Strategist</Button>
          )}
        </div>

        {hasTriedSubmit && hasBlockingErrors ? (
          <div
            role="alert"
            className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800"
          >
            Ada data wajib yang belum lengkap atau formatnya belum sesuai.
            Periksa bagian yang ditandai merah sebelum melanjutkan.
          </div>
        ) : null}
      </form>

      <dialog
        ref={clearDialogRef}
        aria-labelledby="clear-brief-title"
        onClose={handleClearDialogClose}
        onPointerDown={handleDialogPointerDown}
        onPointerUp={handleDialogPointerUp}
        className="m-auto w-[min(92vw,440px)] rounded-3xl border border-neutral-200 bg-white p-6 text-neutral-950 shadow-2xl"
        {...({ closedby: "any" } as Record<string, string>)}
      >
        <h1
          id="clear-brief-title"
          className="text-xl font-semibold tracking-tight text-neutral-950"
        >
          Kosongkan semua isi brief?
        </h1>

        <p className="mt-3 text-sm leading-6 text-neutral-600">
          Data brief, strategi AI, dan hasil preview yang tersimpan di browser
          ini akan dihapus permanen.
        </p>

        <form
          method="dialog"
          className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"
        >
          <Button type="submit" value="cancel" variant="secondary" autoFocus>
            Batal
          </Button>
          <Button
            type="submit"
            value="confirm"
            className="bg-red-600 text-white hover:bg-red-700"
          >
            Ya, Kosongkan
          </Button>
        </form>
      </dialog>
    </div>
  );
}

type StepProps = {
  brief: BusinessBrief;
  errors?: Partial<Record<keyof BusinessBrief, string>>;
  updateBrief: <T extends keyof BusinessBrief>(
    key: T,
    value: BusinessBrief[T]
  ) => void;
  markTouched: (key: keyof BusinessBrief) => void;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
};

function StepHeader({
  eyebrow,
  title,
  description,
  headingRef,
}: {
  eyebrow: string;
  title: string;
  description: string;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  return (
    <div className="mb-8">
      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-emerald-700">
        {eyebrow}
      </p>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-3 text-3xl font-semibold tracking-tight outline-none"
      >
        {title}
      </h2>
      <p className="mt-3 max-w-2xl leading-7 text-neutral-600">
        {description}
      </p>
    </div>
  );
}

function StepIdentity({
  brief,
  errors = {},
  updateBrief,
  markTouched,
  headingRef,
}: StepProps) {
  return (
    <div>
      <StepHeader
        eyebrow="Langkah 1"
        title="Identitas usaha"
        description="Mulai dari informasi paling dasar agar AI memahami siapa yang sedang dibantu."
        headingRef={headingRef}
      />

      <div className="grid gap-5">
        <FieldWrapper
          label="Nama usaha"
          required
          error={errors.businessName}
        >
          <TextInput
            name="businessName"
            value={brief.businessName}
            onChange={(event) => updateBrief("businessName", event.target.value)}
            onBlur={() => markTouched("businessName")}
            autoComplete="organization"
            enterKeyHint="next"
            placeholder="Contoh: Kopi Sore Bu Rina"
          />
        </FieldWrapper>

        <FieldWrapper label="Kategori usaha" required error={errors.category}>
          <Select
            name="category"
            value={brief.category}
            onChange={(event) => {
              updateBrief("category", event.target.value);
              markTouched("category");
            }}
            onBlur={() => markTouched("category")}
          >
            <option value="">Pilih kategori</option>
            {businessCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </FieldWrapper>

        {brief.category === "Lainnya" ? (
          <FieldWrapper
            label="Kategori custom"
            required
            error={errors.customCategory}
          >
            <TextInput
              name="customCategory"
              value={brief.customCategory ?? ""}
              onChange={(event) =>
                updateBrief("customCategory", event.target.value)
              }
              onBlur={() => markTouched("customCategory")}
              enterKeyHint="next"
              placeholder="Contoh: Rental perlengkapan bayi"
            />
          </FieldWrapper>
        ) : null}

        <FieldWrapper
          label="Slogan atau tagline"
          description="Opsional. Kalau belum ada, AI bisa membantu menyarankan nanti."
        >
          <TextInput
            name="slogan"
            value={brief.slogan ?? ""}
            onChange={(event) => updateBrief("slogan", event.target.value)}
            enterKeyHint="next"
            placeholder="Contoh: Kopi rumahan untuk sore yang pelan"
          />
        </FieldWrapper>
      </div>
    </div>
  );
}

function StepProducts({
  brief,
  errors = {},
  updateBrief,
  markTouched,
  headingRef,
}: StepProps) {
  return (
    <div>
      <StepHeader
        eyebrow="Langkah 2"
        title="Produk dan penawaran"
        description="Bagian ini menentukan apakah landing page nanti terasa spesifik atau terlalu generik."
        headingRef={headingRef}
      />

      <div className="grid gap-5">
        <FieldWrapper
          label="Produk atau jasa unggulan"
          required
          error={errors.featuredProducts}
        >
          <Textarea
            name="featuredProducts"
            value={brief.featuredProducts}
            onChange={(event) =>
              updateBrief("featuredProducts", event.target.value)
            }
            onBlur={() => markTouched("featuredProducts")}
            placeholder="Contoh: Kopi susu gula aren, pisang goreng, paket nongkrong sore, dan kopi literan pre-order."
          />
        </FieldWrapper>

        <FieldWrapper
          label="Kisaran harga"
          description="Opsional, tapi sangat membantu untuk konversi."
        >
          <Textarea
            name="priceRange"
            value={brief.priceRange ?? ""}
            onChange={(event) => updateBrief("priceRange", event.target.value)}
            placeholder="Contoh: Minuman mulai Rp12.000, camilan mulai Rp8.000, paket hemat mulai Rp25.000."
          />
        </FieldWrapper>

        <FieldWrapper label="Kelebihan produk atau bahan baku">
          <Textarea
            name="productStrengths"
            value={brief.productStrengths ?? ""}
            onChange={(event) =>
              updateBrief("productStrengths", event.target.value)
            }
            placeholder="Contoh: Pakai biji kopi lokal, gula aren asli, dibuat fresh saat dipesan."
          />
        </FieldWrapper>

        <FieldWrapper label="Mengapa pelanggan harus memilih usaha ini?">
          <Textarea
            name="reasonToChoose"
            value={brief.reasonToChoose ?? ""}
            onChange={(event) =>
              updateBrief("reasonToChoose", event.target.value)
            }
            placeholder="Contoh: Tempatnya santai, harga ramah, cocok untuk mahasiswa dan warga sekitar."
          />
        </FieldWrapper>
      </div>
    </div>
  );
}

type StepContactProps = StepProps & {
  togglePaymentMethod: (method: string) => void;
  updateSocialLink: (
    index: number,
    key: "platform" | "value",
    value: string
  ) => void;
  addSocialLink: () => void;
  removeSocialLink: (index: number) => void;
};

function StepContact({
  brief,
  errors = {},
  updateBrief,
  markTouched,
  headingRef,
  togglePaymentMethod,
  updateSocialLink,
  addSocialLink,
  removeSocialLink,
}: StepContactProps) {
  return (
    <div>
      <StepHeader
        eyebrow="Langkah 3"
        title="Kontak dan operasional"
        description="Pastikan pelanggan tahu cara membeli, bertanya, atau datang ke lokasi."
        headingRef={headingRef}
      />

      <div className="grid gap-5">
        <FieldWrapper
          label="Nomor WhatsApp"
          description="Format Indonesia, misalnya 081234567890 atau 6281234567890."
          required
          error={errors.whatsapp}
        >
          <TextInput
            name="whatsapp"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            value={brief.whatsapp}
            onChange={(event) => updateBrief("whatsapp", event.target.value)}
            onBlur={() => markTouched("whatsapp")}
            placeholder="Contoh: 081234567890"
          />
        </FieldWrapper>

        <FieldWrapper
          label="Link Google Maps"
          description="Opsional. Sertakan https:// jika ingin menautkan lokasi."
          error={errors.mapsUrl}
        >
          <TextInput
            name="mapsUrl"
            type="url"
            inputMode="url"
            autoComplete="url"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            value={brief.mapsUrl ?? ""}
            onChange={(event) => updateBrief("mapsUrl", event.target.value)}
            onBlur={() => markTouched("mapsUrl")}
            placeholder="https://maps.app.goo.gl/..."
          />
        </FieldWrapper>

        <FieldWrapper label="Jam operasional">
          <Textarea
            name="operatingHours"
            value={brief.operatingHours ?? ""}
            onChange={(event) =>
              updateBrief("operatingHours", event.target.value)
            }
            placeholder="Contoh: Senin-Sabtu, 10.00-21.00. Minggu libur."
          />
        </FieldWrapper>

        <fieldset>
          <legend className="text-sm font-semibold text-neutral-900">
            Metode pembayaran
          </legend>

          <div className="mt-3 flex flex-wrap gap-2">
            {paymentMethodOptions.map((method) => {
              const active = brief.paymentMethods.includes(method);

              return (
                <button
                  key={method}
                  type="button"
                  aria-pressed={active}
                  onClick={() => togglePaymentMethod(method)}
                  className={`min-h-11 rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                    active
                      ? "border-neutral-950 bg-neutral-950 text-white"
                      : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100"
                  }`}
                >
                  {method}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <div className="flex items-center justify-between gap-4">
            <legend className="text-sm font-semibold text-neutral-900">
              Media sosial
            </legend>

            <Button type="button" variant="ghost" onClick={addSocialLink}>
              + Tambah
            </Button>
          </div>

          <div className="mt-3 space-y-3">
            {brief.socialLinks.map((item, index) => (
              <div
                key={index}
                className="grid gap-3 md:grid-cols-[1fr_1fr_auto]"
              >
                <TextInput
                  aria-label={`Platform media sosial baris ${index + 1}`}
                  value={item.platform}
                  onChange={(event) =>
                    updateSocialLink(index, "platform", event.target.value)
                  }
                  placeholder="Instagram"
                />

                <TextInput
                  aria-label={`Username atau link media sosial baris ${index + 1}`}
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={item.value}
                  onChange={(event) =>
                    updateSocialLink(index, "value", event.target.value)
                  }
                  placeholder="@tokokumaju atau link"
                />

                <Button
                  type="button"
                  variant="secondary"
                  aria-label={`Hapus media sosial baris ${index + 1}`}
                  onClick={() => removeSocialLink(index)}
                >
                  Hapus
                </Button>
              </div>
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  );
}

function StepGoal({ brief, updateBrief, headingRef }: StepProps) {
  return (
    <div>
      <StepHeader
        eyebrow="Langkah 4"
        title="Tujuan utama website"
        description="Satu website bisa punya banyak informasi, tapi harus punya satu arah tindakan utama."
        headingRef={headingRef}
      />

      <fieldset>
        <legend className="sr-only">Pilih tujuan utama website</legend>
        <div className="grid gap-3 md:grid-cols-2">
          {targetGoalOptions.map((option) => {
            const active = brief.targetGoal === option.value;

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  updateBrief("targetGoal", option.value as TargetGoal)
                }
                className={`min-h-12 rounded-3xl border p-5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                  active
                    ? "border-neutral-950 bg-neutral-950 text-white"
                    : "border-neutral-200 bg-white text-neutral-950 hover:bg-neutral-50"
                }`}
              >
                <p className="font-semibold">{option.label}</p>
                <p
                  className={`mt-2 text-sm leading-6 ${
                    active ? "text-neutral-300" : "text-neutral-500"
                  }`}
                >
                  Jadikan ini tindakan utama yang ingin dilakukan calon
                  pelanggan.
                </p>
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}

function StepStyle({
  brief,
  errors = {},
  updateBrief,
  markTouched,
  headingRef,
}: StepProps) {
  return (
    <div>
      <StepHeader
        eyebrow="Langkah 5"
        title="Gaya brand"
        description="Pilih nuansa visual dan cara bicara yang paling cocok untuk usahamu."
        headingRef={headingRef}
      />

      <div className="grid gap-5">
        <FieldWrapper label="Vibe visual">
          <Select
            name="visualVibe"
            value={brief.visualVibe}
            onChange={(event) =>
              updateBrief("visualVibe", event.target.value as VisualVibe)
            }
          >
            {visualVibeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FieldWrapper>

        {brief.visualVibe === "custom" ? (
          <FieldWrapper
            label="Deskripsikan vibe custom"
            required
            error={errors.customVibe}
          >
            <TextInput
              name="customVibe"
              value={brief.customVibe ?? ""}
              onChange={(event) => updateBrief("customVibe", event.target.value)}
              onBlur={() => markTouched("customVibe")}
              placeholder="Contoh: Tropis, playful, warna cerah, cocok untuk anak muda."
            />
          </FieldWrapper>
        ) : null}

        <FieldWrapper label="Palet warna">
          <Select
            name="colorPalette"
            value={brief.colorPalette}
            onChange={(event) =>
              updateBrief("colorPalette", event.target.value as ColorPalette)
            }
          >
            {colorPaletteOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FieldWrapper>

        <FieldWrapper label="Tone copywriting">
          <Select
            name="copyTone"
            value={brief.copyTone}
            onChange={(event) =>
              updateBrief("copyTone", event.target.value as CopyTone)
            }
          >
            {copyToneOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FieldWrapper>

        <FieldWrapper label="Catatan tambahan">
          <Textarea
            name="extraNotes"
            value={brief.extraNotes ?? ""}
            onChange={(event) => updateBrief("extraNotes", event.target.value)}
            placeholder="Contoh: Jangan terlalu formal. Tonjolkan suasana rumahan dan harga ramah."
          />
        </FieldWrapper>
      </div>
    </div>
  );
}
