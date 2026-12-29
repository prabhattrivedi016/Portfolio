"use client";

import { useState } from "react";
import { LuPlus } from "react-icons/lu";
import { ContactForm } from "@/components/forms/contact-form";
import { PageHeader } from "@/components/layout/page-header";
import Button from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { FilterButtons } from "@/components/ui/filter-buttons";
import { RecordDetails } from "@/components/ui/record-details";
import { RecordTable } from "@/components/ui/record-table";
import { useRecordManager } from "@/hooks/use-record-manager";
import type { Contact } from "@/types/contact";
import type { PickListItem } from "@/types/pick-list";
import type { ContactValues } from "@/validation/contact-schema";

interface ContactManagerProps {
  title: string;
  initialContacts: Contact[];
  types: PickListItem[];
}

export function ContactManager({
  title,
  initialContacts,
  types,
}: ContactManagerProps) {
  const manager = useRecordManager<Contact, ContactValues>(
    initialContacts,
    "/api/contacts",
  );
  const { selected, mode, openPanel, closePanel, toggleActive } = manager;
  const [search, setSearch] = useState("");
  /** Chosen contact type; undefined shows all */
  const [typeId, setTypeId] = useState<number>();

  const query = search.trim().toLowerCase();
  const contacts = manager.items.filter(
    (contact) =>
      (!typeId || contact.typeId === typeId) &&
      `${contact.type} ${contact.value}`.toLowerCase().includes(query),
  );

  async function handleSave(values: ContactValues) {
    const error = await manager.saveForm(values);
    if (error) return error;
    // Make sure the saved contact is visible.
    setSearch("");
    if (typeId) setTypeId(values.typeId);
  }

  return (
    <div onKeyDown={(event) => event.key === "Escape" && closePanel()}>
      <PageHeader
        title={title}
        search={{
          value: search,
          placeholder: "Search contacts",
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

      <FilterButtons
        label="Contact type"
        options={types}
        value={typeId}
        onChange={setTypeId}
      />

      {manager.error && (
        <p role="alert" className="pb-2 text-sm font-semibold text-red-600">
          {manager.error}
        </p>
      )}

      <div className="grid items-start gap-2 lg:grid-cols-[minmax(0,1fr)_17rem]">
        {contacts.length > 0 ? (
          <RecordTable
            records={contacts}
            heading="Contact"
            getTitle={(contact) => contact.value}
            columns={[{ heading: "Type", getText: (contact) => contact.type }]}
            selectedId={selected?.id}
            onSelect={(id) => openPanel({ mode: "view", id })}
            onEdit={(id) => openPanel({ mode: "edit", id })}
            onToggle={toggleActive}
          />
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
            {manager.items.length > 0
              ? "No contacts found"
              : "No contacts yet. Choose Add New to add your first one."}
          </p>
        )}

        <Drawer
          title={
            mode === "create" ? "Add contact" : (selected?.type ?? "Contact details")
          }
          message={manager.message}
          isOpen={manager.isOpen}
          onClose={closePanel}
        >
          {mode !== "view" ? (
            <ContactForm
              key={selected?.id ?? "create"}
              contact={selected}
              types={types}
              defaultTypeId={typeId}
              nextSequence={manager.items.length + 1}
              onSave={handleSave}
              onCancel={closePanel}
            />
          ) : selected ? (
            <RecordDetails
              title={selected.value}
              fields={[["Contact", selected.value]]}
              record={selected}
              editLabel="Edit This Contact"
              onToggle={() => toggleActive(selected)}
              onEdit={() => openPanel({ mode: "edit", id: selected.id })}
            />
          ) : (
            <p className="text-slate-600">
              Add a contact to see its details here.
            </p>
          )}
        </Drawer>
      </div>
    </div>
  );
}
