"use client";

import { useState } from "react";
import { LuPlus } from "react-icons/lu";
import { ExperienceForm } from "@/components/forms/experience-form";
import { PageHeader } from "@/components/layout/page-header";
import Button from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { RecordDetails } from "@/components/ui/record-details";
import { RecordTable } from "@/components/ui/record-table";
import { useRecordManager } from "@/hooks/use-record-manager";
import { formatMonth } from "@/lib/date";
import type { Experience } from "@/types/experience";
import type { ExperienceValues } from "@/validation/experience-schema";

const periodText = ({ startMonth, endMonth }: Experience) =>
  `${formatMonth(startMonth)} - ${endMonth ? formatMonth(endMonth) : "Present"}`;

interface ExperienceManagerProps {
  title: string;
  initialExperience: Experience[];
}

export function ExperienceManager({ title, initialExperience }: ExperienceManagerProps) {
  const manager = useRecordManager<Experience, ExperienceValues>(
    initialExperience,
    "/api/experience",
  );
  const { selected, mode, openPanel, closePanel, toggleActive } = manager;
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const experience = manager.items.filter((item) =>
    [item.jobTitle, item.company, item.location].some((text) =>
      text.toLowerCase().includes(query),
    ),
  );

  async function handleSave(values: ExperienceValues) {
    const error = await manager.saveForm(values);
    if (error) return error;
    setSearch(""); // make sure the saved row is visible
  }

  return (
    <div onKeyDown={(event) => event.key === "Escape" && closePanel()}>
      <PageHeader
        title={title}
        search={{
          value: search,
          placeholder: "Search experience",
          onChange: setSearch,
        }}
        action={
          <Button
            onClick={() => openPanel({ mode: "create" })}
            className="h-10 shrink-0 bg-[#0b5394] text-sm hover:bg-[#0f3a6b]"
          >
            <LuPlus aria-hidden="true" className="size-4" />
            Add New
          </Button>
        }
      />

      {manager.error && (
        <p role="alert" className="pb-2 text-sm font-semibold text-red-600">
          {manager.error}
        </p>
      )}

      <div className="grid items-start gap-2 lg:grid-cols-[minmax(0,1fr)_17rem]">
        {experience.length > 0 ? (
          <RecordTable
            records={experience}
            heading="Job title"
            getTitle={(item) => item.jobTitle}
            getSubtitle={(item) => item.company}
            columns={[
              { heading: "Location", getText: (item) => item.location },
              { heading: "Period", getText: periodText },
            ]}
            selectedId={selected?.id}
            onSelect={(id) => openPanel({ mode: "view", id })}
            onEdit={(id) => openPanel({ mode: "edit", id })}
            onToggle={toggleActive}
          />
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
            {manager.items.length > 0
              ? "No experience found"
              : "No experience yet. Choose Add New to add your first one."}
          </p>
        )}

        <Drawer
          title={mode === "create" ? "Add experience" : (selected?.jobTitle ?? "Experience details")}
          message={manager.message}
          isOpen={manager.isOpen}
          onClose={closePanel}
        >
          {mode !== "view" ? (
            <ExperienceForm
              key={selected?.id ?? "create"}
              experience={selected}
              nextSequence={manager.items.length + 1}
              onSave={handleSave}
              onCancel={closePanel}
            />
          ) : selected ? (
            <RecordDetails
              title={selected.jobTitle}
              fields={[
                ["Company", selected.company],
                ["Location", selected.location],
                ["Period", periodText(selected)],
                ["Description", selected.description],
              ]}
              record={selected}
              editLabel="Edit This Experience"
              onToggle={() => toggleActive(selected)}
              onEdit={() => openPanel({ mode: "edit", id: selected.id })}
            />
          ) : (
            <p className="text-slate-600">Add your experience to see its details here.</p>
          )}
        </Drawer>
      </div>
    </div>
  );
}
