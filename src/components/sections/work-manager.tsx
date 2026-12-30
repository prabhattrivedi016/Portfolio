"use client";

import { useState } from "react";
import { LuPlus } from "react-icons/lu";
import { WorkForm } from "@/components/forms/work-form";
import { PageHeader } from "@/components/layout/page-header";
import Button from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { ImagesField } from "@/components/ui/images-field";
import { RecordDetails } from "@/components/ui/record-details";
import { RecordTable } from "@/components/ui/record-table";
import { useRecordManager } from "@/hooks/use-record-manager";
import type { Work } from "@/types/work";
import { MAX_WORK_IMAGES, type WorkValues } from "@/validation/work-schema";

interface WorkManagerProps {
  title: string;
  initialProjects: Work[];
}

export function WorkManager({ title, initialProjects }: WorkManagerProps) {
  const manager = useRecordManager<Work, WorkValues>(
    initialProjects,
    "/api/work",
  );
  const { selected, mode, openPanel, closePanel, toggleActive } = manager;
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const projects = manager.items.filter((item) =>
    [item.projectName, item.role, item.technologies].some((text) =>
      text.toLowerCase().includes(query),
    ),
  );

  async function handleSave(values: WorkValues) {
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
          placeholder: "Search projects",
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
        {projects.length > 0 ? (
          <RecordTable
            records={projects}
            heading="Project"
            getTitle={(item) => item.projectName}
            getSubtitle={(item) => item.liveUrl}
            columns={[
              { heading: "Role", getText: (item) => item.role },
              { heading: "Technologies", getText: (item) => item.technologies },
              {
                heading: "Images",
                getText: (item) => `${item.images.length} of ${MAX_WORK_IMAGES} images`,
              },
            ]}
            selectedId={selected?.id}
            onSelect={(id) => openPanel({ mode: "view", id })}
            onEdit={(id) => openPanel({ mode: "edit", id })}
            onToggle={toggleActive}
          />
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
            {manager.items.length > 0
              ? "No projects found"
              : "No projects yet. Choose Add New to add your first one."}
          </p>
        )}

        <Drawer
          title={mode === "create" ? "Add project" : (selected?.projectName ?? "Project details")}
          message={manager.message}
          isOpen={manager.isOpen}
          onClose={closePanel}
        >
          {mode !== "view" ? (
            <WorkForm
              key={selected?.id ?? "create"}
              project={selected}
              nextSequence={manager.items.length + 1}
              onSave={handleSave}
              onCancel={closePanel}
            />
          ) : selected ? (
            <>
              <div className="mb-4 border-b border-slate-200 pb-4">
                <ImagesField
                  key={`${selected.id} ${selected.images}`}
                  defaultValue={selected.images}
                  onChange={(images) => manager.saveChange(selected, { images })}
                />
              </div>
              <RecordDetails
                title={selected.projectName}
                fields={[
                  ["Role", selected.role],
                  ["Technologies", selected.technologies],
                  ["Live link", selected.liveUrl],
                  ["Code link", selected.codeUrl],
                  ["Description", selected.description],
                ]}
                record={selected}
                editLabel="Edit This Project"
                onToggle={() => toggleActive(selected)}
                onEdit={() => openPanel({ mode: "edit", id: selected.id })}
              />
            </>
          ) : (
            <p className="text-slate-600">Add a project to see its details here.</p>
          )}
        </Drawer>
      </div>
    </div>
  );
}
