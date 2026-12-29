"use client";

import { useState } from "react";
import { LuPlus } from "react-icons/lu";
import { BasicDetailsForm } from "@/components/forms/basic-details-form";
import { PageHeader } from "@/components/layout/page-header";
import Button from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { RecordDetails } from "@/components/ui/record-details";
import { RecordTable } from "@/components/ui/record-table";
import { UserPhoto } from "@/components/ui/user-photo";
import { useRecordManager } from "@/hooks/use-record-manager";
import type { BasicDetails } from "@/types/basic-details";
import type { PickListItem } from "@/types/pick-list";
import type { BasicDetailsValues } from "@/validation/basic-details-schema";

interface BasicDetailsManagerProps {
  title: string;
  initialDetails: BasicDetails[];
  genders: PickListItem[];
}

export function BasicDetailsManager({
  title,
  initialDetails,
  genders,
}: BasicDetailsManagerProps) {
  const manager = useRecordManager<BasicDetails, BasicDetailsValues>(
    initialDetails,
    "/api/basic-details",
  );
  const { selected, mode, openPanel, closePanel, toggleActive } = manager;
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const details = manager.items.filter((item) =>
    [item.fullName, item.designation, item.address].some((text) =>
      text.toLowerCase().includes(query),
    ),
  );

  async function handleSave(values: BasicDetailsValues) {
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
          placeholder: "Search details",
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
        {details.length > 0 ? (
          <RecordTable
            records={details}
            heading="Name"
            getTitle={(item) => item.fullName}
            getSubtitle={(item) => item.designation}
            columns={[
              { heading: "Birth date", getText: (item) => item.birthDateText },
              { heading: "Gender", getText: (item) => item.gender },
              { heading: "Address", getText: (item) => item.address },
            ]}
            selectedId={selected?.id}
            onSelect={(id) => openPanel({ mode: "view", id })}
            onEdit={(id) => openPanel({ mode: "edit", id })}
            onToggle={toggleActive}
          />
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
            {manager.items.length > 0
              ? "No details found"
              : "No details yet. Choose Add New to add yours."}
          </p>
        )}

        <Drawer
          title={mode === "create" ? "Add details" : (selected?.fullName ?? "Basic details")}
          message={manager.message}
          isOpen={manager.isOpen}
          onClose={closePanel}
        >
          {mode !== "view" ? (
            <BasicDetailsForm
              key={selected?.id ?? "create"}
              details={selected}
              genders={genders}
              nextSequence={manager.items.length + 1}
              onSave={handleSave}
              onCancel={closePanel}
            />
          ) : selected ? (
            <>
              <div className="mb-3">
                <UserPhoto photo={selected.photo} name={selected.fullName} />
              </div>
              <RecordDetails
                title={selected.fullName}
                fields={[
                  ["Designation", selected.designation],
                  ["Date of birth", selected.birthDateText],
                  ["Gender", selected.gender],
                  ["Address", selected.address],
                  ["About me", selected.about],
                ]}
                record={selected}
                editLabel="Edit These Details"
                onToggle={() => toggleActive(selected)}
                onEdit={() => openPanel({ mode: "edit", id: selected.id })}
              />
            </>
          ) : (
            <p className="text-slate-600">Add your details to see them here.</p>
          )}
        </Drawer>
      </div>
    </div>
  );
}
