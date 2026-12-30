"use client";

import { useRouter } from "next/navigation";
import { startTransition, useState } from "react";
import { LuPlus } from "react-icons/lu";
import { UserForm } from "@/components/forms/user-form";
import { PageHeader } from "@/components/layout/page-header";
import Button from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { RecordDetails } from "@/components/ui/record-details";
import { RecordTable } from "@/components/ui/record-table";
import { useRecordManager } from "@/hooks/use-record-manager";
import type { PickListItem } from "@/types/pick-list";
import type { User } from "@/types/user";
import type { UserValues } from "@/validation/user-schema";

const fullName = ({ firstName, middleName, lastName, username }: User) =>
  [firstName, middleName, lastName].filter(Boolean).join(" ") || username;

interface UserManagerProps {
  title: string;
  initialUsers: User[];
  genders: PickListItem[];
}

export function UserManager({ title, initialUsers, genders }: UserManagerProps) {
  const router = useRouter();
  const manager = useRecordManager<User, UserValues>(
    initialUsers,
    "/api/users",
    () => startTransition(() => router.refresh()), // update the list in the top bar
  );
  const { selected, mode, openPanel, closePanel, toggleActive } = manager;
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const users = manager.items.filter((user) =>
    `${fullName(user)} ${user.username} ${user.email} ${user.contact}`
      .toLowerCase()
      .includes(query),
  );

  async function handleSave(values: UserValues) {
    const error = await manager.saveForm(values);
    if (!error) setSearch(""); // make sure the saved user is visible
    return error;
  }

  return (
    <div onKeyDown={(event) => event.key === "Escape" && closePanel()}>
      <PageHeader
        title={title}
        search={{
          value: search,
          placeholder: "Search users",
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
        {users.length > 0 ? (
          <RecordTable
            records={users}
            heading="User"
            getTitle={fullName}
            getSubtitle={(user) => user.username}
            columns={[
              { heading: "Email", getText: (user) => user.email },
              { heading: "Contact", getText: (user) => user.contact },
            ]}
            selectedId={selected?.id}
            onSelect={(id) => openPanel({ mode: "view", id })}
            onEdit={(id) => openPanel({ mode: "edit", id })}
            onToggle={toggleActive}
          />
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
            No users found
          </p>
        )}

        <Drawer
          title={mode === "create" ? "Add user" : selected && fullName(selected)}
          message={manager.message}
          isOpen={manager.isOpen}
          onClose={closePanel}
        >
          {mode !== "view" ? (
            <UserForm
              key={selected?.id ?? "create"}
              user={selected}
              genders={genders}
              onSave={handleSave}
              onCancel={closePanel}
            />
          ) : (
            selected && (
              <RecordDetails
                title={fullName(selected)}
                fields={[
                  ["Username", selected.username],
                  ["Email", selected.email],
                  ["Contact", selected.contact],
                  ["Gender", selected.gender],
                  ["Date of birth", selected.dateOfBirth ?? ""],
                  ["Address", selected.address],
                  ["GitHub", selected.github],
                  ["LinkedIn", selected.linkedIn],
                ]}
                record={selected}
                editLabel="Edit This User"
                onToggle={() => toggleActive(selected)}
                onEdit={() => openPanel({ mode: "edit", id: selected.id })}
              />
            )
          )}
        </Drawer>
      </div>
    </div>
  );
}
