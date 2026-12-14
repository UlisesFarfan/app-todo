import { describe, expect, it } from "vitest";
import { armarHorario, fecha, hora, horariosDelDia, inicioDeSemana } from "./semana";

const turno = (dia: string, desde: string, hasta: string) => ({ _id: "1", title: "Turno", ...armarHorario(dia, desde, hasta) });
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
    expect([14, 15, 16].map((d) => horariosDelDia([noche], dia(d)).length)).toEqual([1, 1, 0]);
  });

  it("el que termina a medianoche no pasa al otro día", () => {
    const tarde = turno("2026-12-14", "18:00", "00:00");
    expect([14, 15].map((d) => horariosDelDia([tarde], dia(d)).length)).toEqual([1, 0]);
  });
});
