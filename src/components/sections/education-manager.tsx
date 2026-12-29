"use client";

import { useState } from "react";
import { LuPlus } from "react-icons/lu";
import { EducationForm } from "@/components/forms/education-form";
import { PageHeader } from "@/components/layout/page-header";
import Button from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { RecordDetails } from "@/components/ui/record-details";
import { RecordTable } from "@/components/ui/record-table";
import { useRecordManager } from "@/hooks/use-record-manager";
import type { Education } from "@/types/education";
import type { EducationValues } from "@/validation/education-schema";

const yearsText = ({ startYear, endYear }: Education) =>
  `${startYear} - ${endYear ?? "Present"}`;

interface EducationManagerProps {
  title: string;
  initialEducation: Education[];
}

export function EducationManager({ title, initialEducation }: EducationManagerProps) {
  const manager = useRecordManager<Education, EducationValues>(
    initialEducation,
    "/api/education",
  );
  const { selected, mode, openPanel, closePanel, toggleActive } = manager;
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const education = manager.items.filter((item) =>
    [item.degree, item.fieldOfStudy, item.institution].some((text) =>
      text.toLowerCase().includes(query),
    ),
  );

  async function handleSave(values: EducationValues) {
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
          placeholder: "Search education",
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
        {education.length > 0 ? (
          <RecordTable
            records={education}
            heading="Degree"
            getTitle={(item) => item.degree}
            getSubtitle={(item) => item.institution}
            columns={[
              { heading: "Field of study", getText: (item) => item.fieldOfStudy },
              { heading: "Years", getText: yearsText },
              { heading: "Grade", getText: (item) => item.grade },
            ]}
            selectedId={selected?.id}
            onSelect={(id) => openPanel({ mode: "view", id })}
            onEdit={(id) => openPanel({ mode: "edit", id })}
            onToggle={toggleActive}
          />
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
            {manager.items.length > 0
              ? "No education found"
              : "No education yet. Choose Add New to add your first one."}
          </p>
        )}

        <Drawer
          title={mode === "create" ? "Add education" : (selected?.degree ?? "Education details")}
          message={manager.message}
          isOpen={manager.isOpen}
          onClose={closePanel}
        >
          {mode !== "view" ? (
            <EducationForm
              key={selected?.id ?? "create"}
              education={selected}
              nextSequence={manager.items.length + 1}
              onSave={handleSave}
              onCancel={closePanel}
            />
          ) : selected ? (
            <RecordDetails
              title={selected.degree}
              fields={[
                ["Field of study", selected.fieldOfStudy],
                ["Institution", selected.institution],
                ["Years", yearsText(selected)],
                ["Grade", selected.grade],
              ]}
              record={selected}
              editLabel="Edit This Education"
              onToggle={() => toggleActive(selected)}
              onEdit={() => openPanel({ mode: "edit", id: selected.id })}
            />
          ) : (
            <p className="text-slate-600">Add your education to see its details here.</p>
          )}
        </Drawer>
      </div>
    </div>
  );
}
