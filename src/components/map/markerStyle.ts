import type { MarkerKind } from "@/types/geo";

/** Fixed marker semantics shared by map, legend and board. */
export const MARKER_COLORS: Record<MarkerKind, { fill: string; ring: string; label: string; text: string }> = {
  "crime-scene": { fill: "#e5484d", ring: "#7d1a20", label: "Gerningssted", text: "#fff" },
  important: { fill: "#f5c242", ring: "#7a5a10", label: "Vigtigt sted", text: "#2a1f05" },
  witness: { fill: "#3e8ed0", ring: "#173d5e", label: "Vidnested", text: "#fff" },
  suspect: { fill: "#9b6ce0", ring: "#43246f", label: "Mistænkt-relateret", text: "#fff" },
  poi: { fill: "#f4f4f5", ring: "#52525b", label: "Interessepunkt", text: "#18181b" },
  evidence: { fill: "#2fb37c", ring: "#0f4a32", label: "Bekræftet bevissted", text: "#fff" },
};

export const MARKER_ORDER: MarkerKind[] = ["crime-scene", "important", "witness", "suspect", "evidence", "poi"];
