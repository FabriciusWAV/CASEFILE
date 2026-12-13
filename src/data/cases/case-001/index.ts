import type { CaseData } from "@/types/case";
import { meta, overview, victim, scene, report } from "./meta";
import { suspects } from "./suspects";
import { items } from "./items";
import { interrogations } from "./interrogations";
import { timeline } from "./timeline";
import { geo } from "./geo";
import { hints } from "./hints";

export const case001: CaseData = {
  meta,
  overview,
  victim,
  scene,
  suspects,
  items,
  interrogations,
  timeline,
  report,
  geo,
  hints,
  // Separate chunk: the truth is never shipped to the UI before submission.
  loadSolution: () => import("./solution").then((m) => m.default),
};
