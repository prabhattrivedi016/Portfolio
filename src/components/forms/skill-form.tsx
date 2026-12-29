"use client";

import { useState, useTransition, type SubmitEvent } from "react";
import { z } from "zod";
import Button from "@/components/ui/button";
import InputField from "@/components/ui/input-field";
import { SequenceField } from "@/components/ui/sequence-field";
import { skillLevels } from "@/config/skills";
import type { PickListItem } from "@/types/pick-list";
import type { Skill } from "@/types/skill";
import {
  skillSchema,
  type SkillErrors,
  type SkillValues,
} from "@/validation/skill-schema";

interface SkillFormProps {
  /** The skill to update; leave out to create a new one */
  skill?: Skill;
  groups: PickListItem[];
  /** Group chosen at first for a new skill */
  defaultGroupId?: number;
  /** Position given to a new one */
  nextSequence: number;
  /** Returns an error message, or undefined once saved */
  onSave: (values: SkillValues) => Promise<string | undefined>;
  onCancel: () => void;
}

export function SkillForm({
  skill,
  groups,
  defaultGroupId,
  nextSequence,
  onSave,
  onCancel,
}: SkillFormProps) {
  const [errors, setErrors] = useState<SkillErrors>({});
  const [formError, setFormError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = skillSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    setErrors(result.success ? {} : z.flattenError(result.error).fieldErrors);
    setFormError(undefined);
    if (!result.success) return;
    startTransition(async () => setFormError(await onSave(result.data)));
  }

  /** Attributes every field needs to link it with its label and error */
  const field = (name: keyof SkillValues) => ({
    id: `skill-${name}`,
    name,
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] && `skill-${name}-error`,
    className: "input-field",
  });

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-3">
      <InputField id="skill-name" label="Skill name" required error={errors.name?.[0]}>
        <input
          {...field("name")}
          autoFocus
          autoComplete="off"
          defaultValue={skill?.name}
          placeholder="Enter a skill"
        />
      </InputField>

      <InputField id="skill-groupId" label="Group" required error={errors.groupId?.[0]}>
        <select
          {...field("groupId")}
          defaultValue={skill?.groupId ?? defaultGroupId ?? ""}
        >
          <option value="">Choose a group</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.value}
            </option>
          ))}
        </select>
      </InputField>

      <InputField id="skill-level" label="Level" error={errors.level?.[0]}>
        <select {...field("level")} defaultValue={skill?.level ?? ""}>
          <option value="">No level</option>
          {skillLevels.map((level, index) => (
            <option key={level} value={index + 1}>
              {level}
            </option>
          ))}
        </select>
      </InputField>

      <InputField id="skill-years" label="Years of experience" error={errors.years?.[0]}>
        <input
          {...field("years")}
          type="number"
          min={0}
          max={60}
          defaultValue={skill?.years ?? 0}
        />
      </InputField>

      <InputField id="skill-description" label="Description" error={errors.description?.[0]}>
        <textarea
          {...field("description")}
          rows={3}
          defaultValue={skill?.description}
          placeholder="What do you use it for?"
        />
      </InputField>

      <SequenceField
        id="skill-sequence"
        defaultValue={skill?.sequence ?? nextSequence}
        error={errors.sequence?.[0]}
      />

      {formError && (
        <p role="alert" className="text-sm text-red-600">
          {formError}
        </p>
      )}

      <div className="flex gap-3">
        <Button
          type="submit"
          isLoading={isPending}
          className="flex-1 bg-[#0b5394] hover:bg-[#0f3a6b]"
        >
          {isPending ? "Saving..." : skill ? "Update" : "Create"}
        </Button>
        <Button variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
}
