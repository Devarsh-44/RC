"use client";

import { useEffect, useState } from "react";
import { X, ArrowUpRight, Check } from "@phosphor-icons/react";
import { STUDIO_INFO } from "@/lib/studio-data";
import { cn } from "@/lib/utils";

interface BriefModalProps {
  open: boolean;
  onClose: () => void;
}

const SCOPES = [
  "Global Rebranding",
  "UI/UX & Product Design",
  "Design System & Tokens",
  "SaaS / Motorsport Telemetry",
];

export function BriefModal({ open, onClose }: BriefModalProps) {
  const [selectedScopes, setSelectedScopes] = useState<string[]>(["UI/UX & Product Design"]);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [notes, setNotes] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) {
      window.addEventListener("keydown", onKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const toggleScope = (scope: string) => {
    setSelectedScopes((prev) =>
      prev.includes(scope) ? prev.filter((item) => item !== scope) : [...prev, scope]
    );
  };

  const buildBriefText = () => {
    const scopeLine = selectedScopes.length > 0 ? selectedScopes.join(", ") : "General Studio Inquiry";
    return `Project Brief for RCintel Design Studio\n\nName: ${name || "Not specified"}\nCompany / Team: ${company || "Not specified"}\nScope: ${scopeLine}\n\nProject Details:\n${notes || "Looking to discuss a new commission."}`;
  };

  const mailtoHref = `mailto:${STUDIO_INFO.email}?subject=${encodeURIComponent(
    `Studio Brief${company ? ` — ${company}` : ""}`
  )}&body=${encodeURIComponent(buildBriefText())}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildBriefText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="brief-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={onClose}
        className="absolute inset-0 bg-[#1F2A36]/80 backdrop-blur-md transition-opacity duration-200"
      />

      <div className="relative w-full max-w-xl rounded-[2rem] bg-[#E1D4C0]/15 p-1.5 ring-1 ring-[#E1D4C0]/20 shadow-[0_24px_80px_rgba(0,0,0,0.45)] animate-in fade-in zoom-in-95 duration-200">
        <div className="rounded-[calc(2rem-0.375rem)] bg-[#1F2A36] p-6 sm:p-8 text-[#F3EEE5]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#9DB4CB]">
                Direct Studio Brief
              </p>
              <h3
                id="brief-modal-title"
                className="mt-1 font-heading text-2xl font-semibold tracking-tight text-[#F3EEE5]"
              >
                Start a commission
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close brief modal"
              className="rc-pressable flex h-9 w-9 items-center justify-center rounded-full border border-[#E1D4C0]/15 bg-[#2B3A4C]/60 text-[#E1D4C0] hover:bg-[#2B3A4C] cursor-pointer"
            >
              <X className="h-4 w-4" weight="bold" />
            </button>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#9DB4CB] mb-2.5">
                Select Scope
              </span>
              <div className="flex flex-wrap gap-2">
                {SCOPES.map((scope) => {
                  const active = selectedScopes.includes(scope);
                  return (
                    <button
                      key={scope}
                      type="button"
                      onClick={() => toggleScope(scope)}
                      className={cn(
                        "rc-pressable rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer border",
                        active
                          ? "border-[#E1D4C0] bg-[#E1D4C0] text-[#1F2A36]"
                          : "border-[#E1D4C0]/20 bg-[#2B3A4C]/40 text-[#E1D4C0] hover:border-[#E1D4C0]/45"
                      )}
                    >
                      {scope}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9DB4CB]">
                  Your Name
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="mt-1.5 w-full rounded-xl border border-[#E1D4C0]/18 bg-[#2B3A4C]/45 px-3.5 py-2.5 text-sm text-[#F3EEE5] placeholder:text-[#9DB4CB]/50 focus:border-[#7393B3] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9DB4CB]">
                  Company / Team
                </span>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Studio or Motorsport Team"
                  className="mt-1.5 w-full rounded-xl border border-[#E1D4C0]/18 bg-[#2B3A4C]/45 px-3.5 py-2.5 text-sm text-[#F3EEE5] placeholder:text-[#9DB4CB]/50 focus:border-[#7393B3] focus:outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9DB4CB]">
                Context & Timeline
              </span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="What are we designing or rebuilding, and what timeline are you targeting?"
                className="mt-1.5 w-full rounded-xl border border-[#E1D4C0]/18 bg-[#2B3A4C]/45 px-3.5 py-2.5 text-sm text-[#F3EEE5] placeholder:text-[#9DB4CB]/50 focus:border-[#7393B3] focus:outline-none resize-none"
              />
            </label>

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handleCopy}
                className="rc-pressable inline-flex items-center justify-center gap-2 rounded-full border border-[#E1D4C0]/20 px-4 py-2.5 text-xs font-medium text-[#E1D4C0] hover:bg-[#2B3A4C]/60 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#9DB4CB]" weight="bold" />
                    <span>Brief copied</span>
                  </>
                ) : (
                  <span>Copy brief text</span>
                )}
              </button>

              <a
                href={mailtoHref}
                className="group rc-pressable inline-flex items-center justify-center gap-2 rounded-full bg-[#E1D4C0] py-1.5 pl-5 pr-1.5 text-sm font-medium text-[#1F2A36] hover:bg-[#F3EEE5]"
              >
                <span>Open in Email</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1F2A36]/10 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" weight="bold" />
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
