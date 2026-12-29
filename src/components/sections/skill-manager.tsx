"use client";

import { useState } from "react";
import { LuPlus } from "react-icons/lu";
import { SkillForm } from "@/components/forms/skill-form";
import { PageHeader } from "@/components/layout/page-header";
import Button from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { FilterButtons } from "@/components/ui/filter-buttons";
import { RecordDetails } from "@/components/ui/record-details";
import { RecordTable } from "@/components/ui/record-table";
import { skillLevels } from "@/config/skills";
import { useRecordManager } from "@/hooks/use-record-manager";
import type { PickListItem } from "@/types/pick-list";
import type { Skill } from "@/types/skill";
import type { SkillValues } from "@/validation/skill-schema";

const levelName = ({ level }: Skill) => (level ? skillLevels[level - 1] : "");

function yearsText({ years }: Skill) {
  if (years === 0) return "Under 1 year";
  return years === 1 ? "1 year" : `${years} years`;
}

interface SkillManagerProps {
  title: string;
  initialSkills: Skill[];
  groups: PickListItem[];
}

export function SkillManager({ title, initialSkills, groups }: SkillManagerProps) {
  const manager = useRecordManager<Skill, SkillValues>(
    initialSkills,
    "/api/skills",
  );
  const { selected, mode, openPanel, closePanel, toggleActive } = manager;
  const [search, setSearch] = useState("");
  /** Chosen group; undefined shows all */
  const [groupId, setGroupId] = useState<number>();

  const query = search.trim().toLowerCase();
  const skills = manager.items.filter(
    (skill) =>
      (!groupId || skill.groupId === groupId) &&
      skill.name.toLowerCase().includes(query),
  );

  async function handleSave(values: SkillValues) {
    const error = await manager.saveForm(values);
    if (error) return error;
    // Make sure the saved skill is visible.
    setSearch("");
    if (groupId) setGroupId(values.groupId);
  }

  return (
    <div onKeyDown={(event) => event.key === "Escape" && closePanel()}>
      <PageHeader
        title={title}
        search={{
          value: search,
          placeholder: "Search skills",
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
        label="Group"
        options={groups}
        value={groupId}
        onChange={setGroupId}
      />

      {manager.error && (
        <p role="alert" className="pb-2 text-sm font-semibold text-red-600">
          {manager.error}
        </p>
      )}

      <div className="grid items-start gap-2 lg:grid-cols-[minmax(0,1fr)_17rem]">
        {skills.length > 0 ? (
          <RecordTable
            records={skills}
            heading="Skill"
            getTitle={(skill) => skill.name}
            getSubtitle={(skill) => skill.description}
            columns={[
              { heading: "Group", getText: (skill) => skill.group },
              { heading: "Level", getText: levelName },
              { heading: "Experience", getText: yearsText },
            ]}
            selectedId={selected?.id}
            onSelect={(id) => openPanel({ mode: "view", id })}
            onEdit={(id) => openPanel({ mode: "edit", id })}
            onToggle={toggleActive}
          />
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
            {manager.items.length > 0
              ? "No skills found"
              : "No skills yet. Choose Add New to add your first one."}
          </p>
        )}

        <Drawer
          title={mode === "create" ? "Add skill" : (selected?.name ?? "Skill details")}
          message={manager.message}
          isOpen={manager.isOpen}
          onClose={closePanel}
        >
          {mode !== "view" ? (
            <SkillForm
              key={selected?.id ?? "create"}
              skill={selected}
              groups={groups}
              defaultGroupId={groupId}
              nextSequence={manager.items.length + 1}
              onSave={handleSave}
              onCancel={closePanel}
            />
          ) : selected ? (
            <RecordDetails
              title={selected.name}
              fields={[
                ["Group", selected.group],
                [
                  "Level",
                  selected.level
                    ? `${levelName(selected)} (${selected.level} of 5)`
                    : "",
                ],
                ["Experience", yearsText(selected)],
                ["Description", selected.description],
              ]}
              record={selected}
              editLabel="Edit This Skill"
              onToggle={() => toggleActive(selected)}
              onEdit={() => openPanel({ mode: "edit", id: selected.id })}
            />
          ) : (
            <p className="text-slate-600">Add a skill to see its details here.</p>
          )}
        </Drawer>
      </div>
    </div>
  );
}
