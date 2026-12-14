import { describe, expect, it } from "vitest";
import type { Horario } from "../api";
import { armarHorario, fecha, hora, inicioDeSemana, primerDia, turnosDelDia } from "./semana";

const turno = (dia: string, desde: string, hasta: string, mas: Partial<Horario> = {}): Horario => ({
  _id: "1",
  title: "Turno",
  ...armarHorario(dia, desde, hasta),
  ...mas,
});
const dia = (d: number) => new Date(2026, 11, d);

describe("semana", () => {
  it("empieza el lunes, también mirada desde el domingo", () => {
    expect(fecha(inicioDeSemana(new Date(2026, 11, 14, 10)))).toBe("2026-12-14");
    expect(fecha(inicioDeSemana(new Date(2026, 11, 20, 23)))).toBe("2026-12-14");
    expect(fecha(inicioDeSemana(new Date(2027, 0, 1)))).toBe("2026-12-28");
  });

  it("un turno de noche termina al día siguiente y se ve en los dos", () => {
    const noche = turno("2026-12-14", "22:00", "06:00");
    expect(fecha(new Date(noche.end))).toBe("2026-12-15");
    expect(hora(new Date(noche.end))).toBe("06:00");
    expect([14, 15, 16].map((d) => turnosDelDia([noche], dia(d)).length)).toEqual([1, 1, 0]);
  });

  it("el que termina a medianoche no pasa al otro día", () => {
    const tarde = turno("2026-12-14", "18:00", "00:00");
    expect([14, 15].map((d) => turnosDelDia([tarde], dia(d)).length)).toEqual([1, 0]);
  });
});

describe("repeticiones", () => {
  // qué días de diciembre de 2026 tienen turno, entre dos fechas
  const diasCon = (h: Horario, desde: number, hasta: number) =>
    Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i).filter((d) => turnosDelDia([h], dia(d)).length > 0);

  it("de lunes a viernes, sin aparecer antes de empezar", () => {
    const h = turno("2026-12-16", "08:00", "17:00", { repeat: "weekly", days: [1, 2, 3, 4, 5] });
    expect(diasCon(h, 14, 23)).toEqual([16, 17, 18, 21, 22, 23]);
    const [t] = turnosDelDia([h], dia(22));
    expect([fecha(new Date(t.start)), hora(new Date(t.start)), hora(new Date(t.end))]).toEqual(["2026-12-22", "08:00", "17:00"]);
  });

  it("todos los días de noche: la que termina y la que empieza, en orden", () => {
    const h = turno("2026-12-14", "22:00", "06:00", { repeat: "daily" });
    expect([14, 15].map((d) => turnosDelDia([h], dia(d)).map((t) => fecha(new Date(t.start))))).toEqual([
      ["2026-12-14"],
      ["2026-12-14", "2026-12-15"],
    ]);
  });

  it("un día salteado no aparece, aunque sea el primero, y los demás siguen", () => {
    const h = turno("2026-12-14", "08:00", "17:00", { repeat: "daily", skip: ["2026-12-14", "2026-12-16"] });
    expect(diasCon(h, 13, 18)).toEqual([15, 17, 18]);
  });

  it("por mes, el 31 se saltea los meses cortos", () => {
    const h = turno("2026-12-31", "08:00", "17:00", { repeat: "monthly" });
    const cae = (mes: number, d: number) => turnosDelDia([h], new Date(2027, mes, d)).length;
    expect([cae(0, 31), cae(1, 28), cae(2, 3), cae(2, 31)]).toEqual([1, 0, 0, 1]);
  });

  it("empieza en el primer día elegido desde la fecha", () => {
    expect(primerDia("2026-12-19", [1, 2, 3, 4, 5])).toBe("2026-12-21");
    expect(primerDia("2026-12-16", [3])).toBe("2026-12-16");
    expect(primerDia("2026-12-16", [0])).toBe("2026-12-20");
  });
});
