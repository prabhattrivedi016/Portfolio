"use client";

import { useState } from "react";
import { LuPlus } from "react-icons/lu";
import { ObjectiveForm } from "@/components/forms/objective-form";
import { PageHeader } from "@/components/layout/page-header";
import Button from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { RecordDetails } from "@/components/ui/record-details";
import { RecordTable } from "@/components/ui/record-table";
import { useRecordManager } from "@/hooks/use-record-manager";
import type { Objective } from "@/types/objective";
import type { ObjectiveValues } from "@/validation/objective-schema";

interface ObjectiveManagerProps {
  title: string;
  initialObjectives: Objective[];
}

export function ObjectiveManager({ title, initialObjectives }: ObjectiveManagerProps) {
  const manager = useRecordManager<Objective, ObjectiveValues>(
    initialObjectives,
    "/api/objective",
  );
  const { selected, mode, openPanel, closePanel, toggleActive } = manager;
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const objectives = manager.items.filter((item) =>
    [item.title, item.description].some((text) =>
      text.toLowerCase().includes(query),
    ),
  );

  async function handleSave(values: ObjectiveValues) {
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
          placeholder: "Search objectives",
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
        {objectives.length > 0 ? (
          <RecordTable
            records={objectives}
            heading="Objective"
            getTitle={(item) => item.title}
            getSubtitle={(item) => item.description}
            selectedId={selected?.id}
            onSelect={(id) => openPanel({ mode: "view", id })}
            onEdit={(id) => openPanel({ mode: "edit", id })}
            onToggle={toggleActive}
          />
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
            {manager.items.length > 0
              ? "No objectives found"
              : "No objectives yet. Choose Add New to add your first one."}
          </p>
        )}

        <Drawer
          title={mode === "create" ? "Add objective" : (selected?.title ?? "Objective details")}
          message={manager.message}
          isOpen={manager.isOpen}
          onClose={closePanel}
        >
          {mode !== "view" ? (
            <ObjectiveForm
              key={selected?.id ?? "create"}
              objective={selected}
              nextSequence={manager.items.length + 1}
              onSave={handleSave}
              onCancel={closePanel}
            />
          ) : selected ? (
            <RecordDetails
              title={selected.title}
              fields={[
                ["Objective", selected.description],
              ]}
              record={selected}
              editLabel="Edit This Objective"
              onToggle={() => toggleActive(selected)}
              onEdit={() => openPanel({ mode: "edit", id: selected.id })}
            />
          ) : (
            <p className="text-slate-600">Add an objective to see its details here.</p>
          )}
        </Drawer>
      </div>
    </div>
  );
}
