"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2 } from "lucide-react";
import { useId, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, fieldBase } from "@/components/enquiry/EnquiryForm";
import { ownerRequestSchema, type OwnerRequestInput } from "@/lib/listings/schema";
import { cn } from "@/lib/utils";

const KINDS = [
  { id: "claim", label: "List it with Farmhouze (free)", done: "Thank you! We'll call you to set it up — listing is free." },
  { id: "correct", label: "Correct something on this page", done: "Thanks — we'll fix it and may call you to check." },
  { id: "remove", label: "Remove this page", done: "Done — this page has been removed from Farmhouze. It can take a minute to disappear everywhere." },
] as const;

/** For the owner: claim, correct or remove a directory listing. */
export function OwnerRequestForm({ listing }: { listing: string }) {
  const uid = useId();
  const id = (n: string) => `${uid}-${n}`;
  const [done, setDone] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<OwnerRequestInput>({
    resolver: zodResolver(ownerRequestSchema),
    mode: "onTouched",
    defaultValues: { listing, kind: "claim", name: "", phone: "", message: "", company: "" },
  });
  const kind = useWatch({ control, name: "kind" });

  if (done)
    return (
      <div role="status" className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sage text-cream">
          <Check className="size-5" strokeWidth={1.5} aria-hidden="true" />
        </span>
        <p className="text-muted">{done}</p>
      </div>
    );

  return (
    <form
      noValidate
      className="grid gap-5"
      onSubmit={handleSubmit(async (data) => {
        setErr("");
        const res = await fetch("/api/listings/owner", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
        const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
        if (res.ok && json.ok) setDone(KINDS.find((k) => k.id === data.kind)?.done ?? "Thanks!");
        else setErr(json.error ?? "Something went wrong. Please try again, or WhatsApp us.");
      })}
    >
      <fieldset className="grid gap-2">
        <legend className="eyebrow mb-1 text-muted">What would you like?</legend>
        {KINDS.map((k) => (
          <label key={k.id} className={cn("flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl border px-4 py-2", kind === k.id ? "border-sage bg-sage/5" : "border-line")}>
            <input type="radio" value={k.id} className="accent-[var(--sage)]" {...register("kind")} />
            <span>{k.label}</span>
          </label>
        ))}
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" id={id("n")} error={errors.name?.message}>
          <input id={id("n")} autoComplete="name" className={fieldBase} aria-invalid={!!errors.name} {...register("name")} />
        </Field>
        <Field label="Phone / WhatsApp" id={id("p")} error={errors.phone?.message}>
          <input id={id("p")} type="tel" inputMode="tel" autoComplete="tel-national" className={cn(fieldBase, "font-mono")} aria-invalid={!!errors.phone} {...register("phone")} />
        </Field>
      </div>
      <Field label={kind === "correct" ? "What should we correct?" : "Message (optional)"} id={id("m")} error={errors.message?.message}>
        <textarea id={id("m")} rows={3} className={cn(fieldBase, "min-h-24 py-3")} aria-invalid={!!errors.message} {...register("message")} />
      </Field>
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <input tabIndex={-1} autoComplete="off" {...register("company")} />
      </div>
      {err && (
        <p role="alert" className="text-sm text-terra">
          {err}
        </p>
      )}
      <Button type="submit" variant={kind === "remove" ? "outline" : "primary"} className={cn("justify-self-start", kind === "remove" && "text-ink")} disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="animate-spin" />} {kind === "remove" ? "Remove this page" : kind === "correct" ? "Send correction" : "Yes, list it free"}
      </Button>
    </form>
  );
}
