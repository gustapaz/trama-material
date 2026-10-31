import { it, expect } from "vitest";
import {
  defaults,
  valid,
  normalize,
  fresh,
  parse,
  saveStudy,
  offset,
  exportText,
} from "../src/model";
it("normaliza valores de formulário sem alterar a referência", () => {
  expect(valid(defaults())).toBe(true);
  expect(
    normalize({ ...defaults(), fold: "30" as unknown as number }).fold,
  ).toBe(30);
});
it.each([
  { texture: "x" },
  { fold: 66 },
  { fold: -1 },
  { turn: 21 },
  { zoom: 99 },
  { light: "red" },
  { backdrop: "x" },
  { compare: "x" },
  { zoom: 120.5 },
])("rejeita ajuste fora dos limites %j", (p) =>
  expect(valid({ ...defaults(), ...p })).toBe(false),
);
it("mantém seis estudos e restaura o estado", () => {
  let d = fresh();
  for (let i = 0; i < 8; i++)
    d = saveStudy(d, {
      id: "T-" + i,
      at: i,
      settings: defaults(),
      note: "Fios <b>literais</b>",
    });
  expect(d.studies.length).toBe(6);
  expect(d.studies[0].id).toBe("T-2");
  expect(parse(JSON.stringify(d))).toEqual(d);
  expect(exportText(d)).toContain("Fios <b>literais</b>");
});
it("rejeita arquivo com parâmetros inválidos e IDs repetidos", () => {
  const s = { id: "T-ABC", at: 1, settings: defaults(), note: "" };
  expect(parse(JSON.stringify({ ...fresh(), studies: [s, s] }))).toBeNull();
  expect(
    parse(
      JSON.stringify({
        ...fresh(),
        studies: [{ ...s, settings: { ...defaults(), zoom: 0 } }],
      }),
    ),
  ).toBeNull();
  expect(parse("null")).toBeNull();
});
it("ordena as três amostras em torno da selecionada sem repetir posição", () => {
  for (let index = 0; index < 3; index++) {
    expect(offset(index, index)).toBe(0);
    expect([0, 1, 2].map((i) => offset(i, index)).sort()).toEqual([-1, 0, 1]);
  }
});
