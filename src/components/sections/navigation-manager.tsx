"use client";

import { useRouter } from "next/navigation";
import { startTransition, useState } from "react";
import { LuArrowUpDown, LuPlus } from "react-icons/lu";
import { NavigationForm } from "@/components/forms/navigation-form";
import { PageHeader } from "@/components/layout/page-header";
import Button from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { RecordDetails } from "@/components/ui/record-details";
import { RecordTable } from "@/components/ui/record-table";
import { SequenceList } from "@/components/ui/sequence-list";
import { useRecordManager } from "@/hooks/use-record-manager";
import type { NavigationItem } from "@/types/navigation";
import type { NavigationValues } from "@/validation/navigation-schema";

interface NavigationManagerProps {
  initialItems: NavigationItem[];
}

export function NavigationManager({ initialItems }: NavigationManagerProps) {
  const router = useRouter();
  const manager = useRecordManager<NavigationItem, NavigationValues>(
    initialItems,
    "/api/navigation",
    () => startTransition(() => router.refresh()), // update the sidebar
  );
  const { selected, mode, openPanel, closePanel, toggleActive } = manager;
  const toggleVisible = (item: NavigationItem) =>
    manager.saveChange(item, { visible: !item.visible });
  const [search, setSearch] = useState("");
  const [isSorting, setIsSorting] = useState(false);

  const query = search.trim().toLowerCase();
  const rows = manager.items.filter((i) =>
    `${i.title} ${i.url}`.toLowerCase().includes(query),
  );

  async function handleSave(values: NavigationValues) {
    const error = await manager.saveForm(values);
    if (!error) setSearch("");
    return error;
  }

  async function handleSaveSequence(ids: number[]) {
    const error = await manager.saveSequence(ids);
    if (error) return error;
    setIsSorting(false);
  }

  return (
    <div onKeyDown={(event) => event.key === "Escape" && closePanel()}>
      <PageHeader
        title="Navigation Pane"
        search={isSorting ? undefined : {
          value: search,
          placeholder: "Search sub-menu name",
          onChange: setSearch,
        }}
        action={
          !isSorting && (
            <>
              <Button
                variant="secondary"
                disabled={manager.items.length < 2}
                onClick={() => {
                  closePanel();
                  setSearch("");
                  setIsSorting(true);
                }}
                className="h-10 shrink-0 text-sm"
              >
                <LuArrowUpDown aria-hidden="true" className="size-4" />
                Change Sequence
              </Button>
              <Button
                onClick={() => openPanel({ mode: "create" })}
                className="h-10 shrink-0 bg-[#0b5394] text-sm hover:bg-[#0f3a6b]"
              >
                <LuPlus aria-hidden="true" className="size-4" />
                Add New
              </Button>
            </>
          )
        }
      />

      {manager.error && (
        <p role="alert" className="pb-2 text-sm font-semibold text-red-600">
          {manager.error}
        </p>
      )}

      {isSorting ? (
        <SequenceList
          records={manager.items.map(({ id, title, url, active }) => ({
            id,
            title,
            subtitle: url,
            active,
          }))}
          onSave={handleSaveSequence}
          onCancel={() => setIsSorting(false)}
        />
      ) : (
        <div className="grid items-start gap-2 lg:grid-cols-[minmax(0,1fr)_17rem]">
          {rows.length > 0 ? (
            <RecordTable
              records={rows}
              heading="Sub-menu"
              getTitle={(item) => item.title}
              getSubtitle={(item) => item.url}
              selectedId={selected?.id}
              onSelect={(id) => openPanel({ mode: "view", id })}
              onEdit={(id) => openPanel({ mode: "edit", id })}
              onToggle={toggleActive}
              onToggleVisible={toggleVisible}
            />
          ) : (
            <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
              {query ? "No sub-menu found" : "Nothing added yet"}
            </p>
          )}

          <Drawer
            title={mode === "create" ? "Create new" : selected?.title}
            message={manager.message}
            isOpen={manager.isOpen}
            onClose={closePanel}
          >
            {mode !== "view" ? (
              <NavigationForm
                key={selected?.id ?? "create"}
                item={selected}
                nextSequence={manager.items.length + 1}
                onSave={handleSave}
                onCancel={closePanel}
              />
            ) : (
              selected && (
                <RecordDetails
                  title={selected.title}
                  fields={[["URL", selected.url]]}
                  record={selected}
                  editLabel="Edit This Page"
                  onToggle={() => toggleActive(selected)}
                  onToggleVisible={() => toggleVisible(selected)}
                  onEdit={() => openPanel({ mode: "edit", id: selected.id })}
                />
              )
            )}
          </Drawer>
        </div>
      )}
    </div>
  );
}
