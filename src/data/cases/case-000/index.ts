import type { CaseData } from "@/types/case";
import { meta, overview, victim, scene, report } from "./meta";
import { suspects } from "./suspects";
import { items } from "./items";
import { interrogations } from "./interrogations";
import { timeline } from "./timeline";
import { geo } from "./geo";
import { hints } from "./hints";

/** The practice case: short, easy, optional. */
export const case000: CaseData = {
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
  loadSolution: () => import("./solution").then((m) => m.default),
};
