"use client";

import Image from "next/image";
import { useState } from "react";
import { LuCircleCheck, LuExternalLink } from "react-icons/lu";
import { PageHeader } from "@/components/layout/page-header";
import Button from "@/components/ui/button";
import { FilterButtons } from "@/components/ui/filter-buttons";
import type { PortfolioDesign } from "@/types/portfolio-design";

const types = [
  { id: 1, value: "Animated" },
  { id: 2, value: "Classic" },
];

interface PortfolioDesignManagerProps {
  title: string;
  initialDesigns: PortfolioDesign[];
}

export function PortfolioDesignManager({
  title,
  initialDesigns,
}: PortfolioDesignManagerProps) {
  const [selectedId, setSelectedId] = useState(
    initialDesigns.find((design) => design.selected)?.id,
  );
  const [savingId, setSavingId] = useState<number>();
  const [result, setResult] = useState({ success: true, message: "" });
  const [search, setSearch] = useState("");
  const [typeId, setTypeId] = useState<number>();

  const type = types.find(({ id }) => id === typeId)?.value;
  const query = search.trim().toLowerCase();
  const designs = initialDesigns.filter(
    (design) =>
      design.name.toLowerCase().includes(query) && (!type || design.type === type),
  );

  async function choose({ id, name }: PortfolioDesign) {
    setSavingId(id);
    let saved: { success: boolean; message: string };
    try {
      const response = await fetch("/api/portfolio-design", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      saved = await response.json();
    } catch {
      saved = { success: false, message: "Unable to save right now. Please try again." };
    }
    if (saved.success) {
      setSelectedId(id);
      saved.message = `Your home page now uses ${name}`;
    }
    setResult(saved);
    setSavingId(undefined);
  }

  return (
    <>
      <PageHeader
        title={title}
        search={{ value: search, placeholder: "Search designs", onChange: setSearch }}
        action={
          <a
            href="/"
            target="_blank"
            className="flex h-10 items-center gap-2 rounded-lg bg-[#0b5394] px-4 text-sm font-semibold text-white hover:bg-[#0f3a6b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          >
            <LuExternalLink aria-hidden="true" className="size-4" />
            Open Portfolio
          </a>
        }
      />
      <FilterButtons label="Filter by type" options={types} value={typeId} onChange={setTypeId} />
      <p
        role="status"
        className={`font-semibold not-empty:mb-3 not-empty:rounded-lg not-empty:px-4 not-empty:py-2 ${result.success ? "bg-green-100 text-green-900" : "bg-red-100 text-red-900"}`}
      >
        {result.message}
      </p>

      {designs.length ? (
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {designs.map((design) => {
            const selected = design.id === selectedId;
            return (
              <li
                key={design.id}
                className={`rounded-2xl border-2 p-2 ${selected ? "border-[#0b5394] bg-[#e0ecf8]" : "border-slate-200 bg-white"}`}
              >
                <Image
                  src={`/portfolio/previews/${design.code}.jpg`}
                  alt={`Preview of ${design.name}`}
                  width={640}
                  height={430}
                  unoptimized
                  className="h-auto w-full rounded-lg"
                />
                <div className="flex items-center justify-between gap-2 px-1 py-1">
                  <h2 className="font-bold">{design.name}</h2>
                  <a
                    href={`/portfolio/${design.code}`}
                    target="_blank"
                    aria-label={`Preview ${design.name}`}
                    className="flex min-h-11 items-center gap-1.5 px-1 text-sm font-semibold text-[#0b5394] hover:underline"
                  >
                    Preview
                    <LuExternalLink aria-hidden="true" className="size-4" />
                  </a>
                </div>
                {selected ? (
                  <p className="flex h-11 items-center justify-center gap-2 font-semibold text-[#0b5394]">
                    <LuCircleCheck aria-hidden="true" className="size-5" />
                    On your home page
                  </p>
                ) : (
                  <Button
                    onClick={() => choose(design)}
                    isLoading={savingId === design.id}
                    disabled={savingId !== undefined}
                    aria-label={`Use ${design.name}`}
                    className="h-11 w-full bg-[#0b5394] hover:bg-[#0f3a6b]"
                  >
                    Use This Design
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-2xl border border-slate-200 bg-white p-6">No designs found.</p>
      )}
    </>
  );
}
