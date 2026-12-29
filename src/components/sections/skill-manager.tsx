"use client";

import { useState } from "react";
import { LuArrowUpDown, LuPlus } from "react-icons/lu";
import { SkillForm } from "@/components/forms/skill-form";
import { PageHeader } from "@/components/layout/page-header";
import Button from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { FilterButtons } from "@/components/ui/filter-buttons";
import { RecordDetails } from "@/components/ui/record-details";
import { RecordTable } from "@/components/ui/record-table";
import { SequenceList } from "@/components/ui/sequence-list";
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

/** The groups that have skills, in the order of the skills */
const groupsOf = (skills: Skill[]) =>
  [...new Map(skills.map((s) => [s.groupId, s.group]))].map(([id, value]) => ({
    id,
    value,
  }));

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

  /** New order of all skills while the sequence is being changed */
  const [draft, setDraft] = useState<Skill[]>();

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

  /** Applies a new order of the groups or, when a group is chosen, of its skills. */
  function handleReorder(ids: number[]) {
    if (!draft) return;
    const key = groupId ? "id" : "groupId";
    const sorted = ids.flatMap((id) => draft.filter((s) => s[key] === id));
    setDraft(
      groupId
        ? draft.map((s) => (s.groupId === groupId ? sorted.shift()! : s))
        : sorted,
    );
  }

  async function handleSaveSequence() {
    const error = await manager.saveSequence((draft ?? []).map(({ id }) => id));
    if (error) return error;
    setDraft(undefined);
  }

  return (
    <div onKeyDown={(event) => event.key === "Escape" && closePanel()}>
      <PageHeader
        title={title}
        search={draft ? undefined : {
          value: search,
          placeholder: "Search skills",
          onChange: setSearch,
        }}
        action={
          !draft && (
            <>
              <Button
                variant="secondary"
                disabled={manager.items.length < 2}
                onClick={() => {
                  closePanel();
                  setSearch("");
                  setGroupId(undefined);
                  setDraft(manager.items);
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

      <FilterButtons
        label="Group"
        options={draft ? groupsOf(draft) : groups}
        value={groupId}
        onChange={setGroupId}
      />

      {manager.error && (
        <p role="alert" className="pb-2 text-sm font-semibold text-red-600">
          {manager.error}
        </p>
      )}

      {draft ? (
        <>
          <p className="pb-2 text-sm text-slate-600">
            {groupId
              ? "Set the order of the skills in this group."
              : "Set the order of the groups. Choose a group above to order its skills."}
          </p>
          <SequenceList
            key={groupId ?? "groups"}
            records={
              groupId
                ? draft
                    .filter((skill) => skill.groupId === groupId)
                    .map(({ id, name, description, active }) => ({
                      id,
                      title: name,
                      subtitle: description,
                      active,
                    }))
                : groupsOf(draft).map(({ id, value }) => ({
                    id,
                    title: value,
                    subtitle: draft
                      .filter((skill) => skill.groupId === id)
                      .map(({ name }) => name)
                      .join(", "),
                    active: true,
                  }))
            }
            isChanged={draft.some(({ id }, i) => id !== manager.items[i].id)}
            onChange={handleReorder}
            onSave={handleSaveSequence}
            onCancel={() => setDraft(undefined)}
          />
        </>
      ) : (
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
      )}
    </div>
  );
}
