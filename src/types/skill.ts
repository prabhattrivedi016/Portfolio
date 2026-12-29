export interface Skill {
  id: number;
  uniqueId: string;
  name: string;
  groupId: number;
  group: string;
  /** 1 to 5, or null when not given */
  level: number | null;
  years: number;
  description: string;
  active: boolean;
  /** Position in the list, from 1 */
  sequence: number;
  createdBy: string;
  createdOn: string;
  modifiedBy: string;
  modifiedOn: string;
}

/** Row returned by dbo.usp_GetSkill. */
export interface SkillRow {
  skillId: number;
  uniqueId: string;
  skillName: string;
  skillGroupId: number;
  skillGroup: string;
  skillLevel: number | null;
  experienceYears: number;
  description: string;
  isActive: boolean;
  sequence: number;
  createdBy: string;
  createdOn: Date;
  lastModifiedBy: string | null;
  lastModifiedOn: Date | null;
}
