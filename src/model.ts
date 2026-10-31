export const textures = [
  {
    id: "sand",
    name: "Areia",
    subtitle: "Dobras e luz lateral",
    author: "Anna Maxelante",
    source: "close-up-of-linen-fabric-8774406",
    description:
      "O volume faz a mesma superfície parecer clara e escura. Observe a passagem entre uma dobra e outra.",
  },
  {
    id: "mist",
    name: "Névoa",
    subtitle: "Linhas quase invisíveis",
    author: "Eva Bronzini",
    source: "gray-textile-6485437",
    description:
      "Uma trama regular encontra pequenas irregularidades. A distância transforma os fios em uma superfície contínua.",
  },
  {
    id: "raw",
    name: "Cru",
    subtitle: "O relevo em primeiro plano",
    author: "Alesia Kozik",
    source: "white-textile-in-close-up-view-7911703",
    description:
      "Luz e sombra desenham um relevo miúdo. O recorte aproxima uma textura que quase desaparece de longe.",
  },
];
export type Settings = {
  texture: string;
  fold: number;
  turn: number;
  zoom: number;
  light: string;
  backdrop: string;
  compare: string;
};
export type Study = {
  id: string;
  at: number;
  settings: Settings;
  note: string;
};
export type Data = { version: 1; studies: Study[]; quiet: boolean };
export const defaults = (): Settings => ({
  texture: "sand",
  fold: 24,
  turn: -8,
  zoom: 100,
  light: "day",
  backdrop: "chalk",
  compare: "none",
});
export const fresh = (): Data => ({ version: 1, studies: [], quiet: false });
export function valid(s: unknown): s is Settings {
  if (!s || typeof s !== "object") return false;
  const p = s as Settings;
  return (
    textures.some((t) => t.id === p.texture) &&
    ["day", "warm", "cool"].includes(p.light) &&
    ["chalk", "sage", "ink"].includes(p.backdrop) &&
    (p.compare === "none" || textures.some((t) => t.id === p.compare)) &&
    Number.isInteger(p.fold) &&
    p.fold >= 0 &&
    p.fold <= 65 &&
    Number.isInteger(p.turn) &&
    p.turn >= -20 &&
    p.turn <= 20 &&
    Number.isInteger(p.zoom) &&
    p.zoom >= 100 &&
    p.zoom <= 160
  );
}
export function normalize(s: Settings): Settings {
  return {
    ...s,
    fold: Number(s.fold),
    turn: Number(s.turn),
    zoom: Number(s.zoom),
  };
}
export function parse(raw: string): Data | null {
  try {
    const d = JSON.parse(raw);
    if (
      d.version !== 1 ||
      typeof d.quiet !== "boolean" ||
      !Array.isArray(d.studies) ||
      d.studies.length > 6
    )
      return null;
    const ids = new Set();
    for (const v of d.studies) {
      if (
        !v ||
        !/^T-[A-Z0-9-]{1,40}$/.test(v.id) ||
        ids.has(v.id) ||
        !Number.isSafeInteger(v.at) ||
        v.at < 0 ||
        !valid(v.settings) ||
        typeof v.note !== "string" ||
        v.note.length > 220
      )
        return null;
      ids.add(v.id);
    }
    return { version: 1, studies: d.studies, quiet: d.quiet };
  } catch {
    return null;
  }
}
export function saveStudy(d: Data, study: Study): Data {
  return valid(study.settings) && !d.studies.some((v) => v.id === study.id)
    ? { ...d, studies: [...d.studies, study].slice(-6) }
    : d;
}
export function offset(i: number, index: number) {
  return ((i - index + 4) % 3) - 1;
}
export function describe(s: Settings) {
  return `${textures.find((t) => t.id === s.texture)!.name} · dobra ${s.fold}° · rotação ${s.turn}° · detalhe ${s.zoom}% · luz ${s.light} · fundo ${s.backdrop}${s.compare !== "none" ? " · comparação " + textures.find((t) => t.id === s.compare)!.name : ""}`;
}
export function exportText(d: Data) {
  return (
    "TRAMA — ESTUDOS DE SUPERFÍCIE\nFotografias reais. Dobras e iluminação digitais, sem simulação física ou especificação de fibra.\n\n" +
    d.studies
      .map((s) => `${s.id}\n${describe(s.settings)}\n${s.note || "Sem nota."}`)
      .join("\n\n") +
    "\n\nhttps://gustapaz.github.io/trama-material/"
  );
}
