import type { IconType } from "react-icons";
import { DiMsqlServer } from "react-icons/di";
import { FaLinkedinIn } from "react-icons/fa6";
import { LuCode, LuDatabase, LuGlobe, LuInfinity, LuMail, LuPhone, LuServer, LuTable2, LuWrench } from "react-icons/lu";
import {
  SiAngular, SiBootstrap, SiCss, SiDocker, SiDotnet, SiGit, SiGithub, SiHtml5, SiJavascript, SiMongodb,
  SiMysql, SiNextdotjs, SiNodedotjs, SiPostgresql, SiPython, SiReact, SiTailwindcss, SiTypescript, SiWhatsapp,
} from "react-icons/si";

/** First match wins, so special names stand above general ones. */
const icons: [RegExp, IconType][] = [
  [/github/i, SiGithub], [/\bgit\b/i, SiGit], [/linkedin/i, FaLinkedinIn], [/whatsapp/i, SiWhatsapp],
  [/mail/i, LuMail], [/phone|number|mobile/i, LuPhone], [/website/i, LuGlobe],
  [/next/i, SiNextdotjs], [/react/i, SiReact], [/angular/i, SiAngular], [/typescript/i, SiTypescript],
  [/node/i, SiNodedotjs], [/javascript/i, SiJavascript], [/\.net|c#/i, SiDotnet], [/python/i, SiPython],
  [/tailwind/i, SiTailwindcss], [/bootstrap/i, SiBootstrap], [/html/i, SiHtml5], [/css/i, SiCss],
  [/postgres/i, SiPostgresql], [/mysql/i, SiMysql], [/mongo/i, SiMongodb], [/sql server/i, DiMsqlServer],
  [/docker/i, SiDocker], [/ci\/?cd|devops|pipeline/i, LuInfinity], [/dbms/i, LuTable2], [/sql|database/i, LuDatabase],
  [/backend|api|server/i, LuServer], [/tool/i, LuWrench],
];


/** Logo for a skill, technology or contact type; the group helps when the name is unknown. */
export function TopicIcon({ name, group = "" }: { name: string; group?: string }) {
  const Icon = (icons.find(([test]) => test.test(name)) ?? icons.find(([test]) => test.test(group)))?.[1] ?? LuCode;
  return <Icon aria-hidden="true" />;
}
