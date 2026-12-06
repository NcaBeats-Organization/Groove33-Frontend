import type { Condition } from "@/lib/types";

interface ConditionInfo {
  label: string;
  description: string;
}

export const CONDITIONS: Condition[] = ["M", "NM", "VG+", "VG"];

export const CONDITION_INFO: Record<Condition, ConditionInfo> = {
  M: {
    label: "Precintado",
    description: "Sin abrir, sellado de fábrica.",
  },
  NM: {
    label: "Casi nuevo",
    description: "Sin marcas audibles ni desgaste visible.",
  },
  "VG+": {
    label: "Muy bueno",
    description: "Uso ligero, con marcas mínimas que no afectan la escucha.",
  },
  VG: {
    label: "Bueno con desgaste",
    description: "Marcas visibles y algo de ruido de superficie.",
  },
};

export function conditionInfo(condition: string): ConditionInfo {
  return CONDITION_INFO[condition as Condition] ?? {
    label: condition,
    description: "",
  };
}

export function conditionLabel(condition: string): string {
  return conditionInfo(condition).label;
}

export function conditionWithLabel(condition: string): string {
  const label = conditionLabel(condition);
  return label === condition ? condition : `${condition} · ${label}`;
}
