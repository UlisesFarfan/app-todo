import { describe, expect, it } from "vitest";
import { armarHorario, esEditable, eventosDelDia, fecha, hora, horarioEnDia, inicioDeSemana, instante, type Evento } from "./semana";

const ev = (start: Evento["start"], end: Evento["end"], mas: Partial<Evento> = {}): Evento => ({ id: "1", htmlLink: "", start, end, ...mas });
const turno = (dia: string, desde: string, hasta: string) => {
  const h = armarHorario(dia, desde, hasta);
  return ev(h.start, h.end);
};
const dia = (d: number) => new Date(2026, 11, d);

describe("semana", () => {
  it("empieza el lunes, también mirada desde el domingo", () => {
    expect(fecha(inicioDeSemana(new Date(2026, 11, 14, 10)))).toBe("2026-12-14");
    expect(fecha(inicioDeSemana(new Date(2026, 11, 20, 23)))).toBe("2026-12-14");
    expect(fecha(inicioDeSemana(new Date(2027, 0, 1)))).toBe("2026-12-28");
  });

  it("un turno de noche termina al día siguiente y se ve en los dos", () => {
    const noche = turno("2026-12-14", "22:00", "06:00");
    expect(fecha(instante(noche.end))).toBe("2026-12-15");
    expect(hora(instante(noche.end))).toBe("06:00");
    expect([14, 15, 16].map((d) => eventosDelDia([noche], dia(d)).length)).toEqual([1, 1, 0]);
    expect(horarioEnDia(noche, dia(14))).toBe("22:00 a 06:00");
  });

  it("el que termina a medianoche no pasa al otro día", () => {
    const tarde = turno("2026-12-14", "18:00", "00:00");
    expect([14, 15].map((d) => eventosDelDia([tarde], dia(d)).length)).toEqual([1, 0]);
  });

  it("el de todo el día cae en su fecha local", () => {
    const feriado = ev({ date: "2026-12-25" }, { date: "2026-12-26" });
    expect([24, 25, 26].map((d) => eventosDelDia([feriado], dia(d)).length)).toEqual([0, 1, 0]);
    expect(horarioEnDia(feriado, dia(25))).toBe("Todo el día");
  });

  it("solo se editan acá los que entran en el formulario y no tienen invitados", () => {
    const t = turno("2026-12-14", "09:00", "17:00");
    expect(esEditable(t)).toBe(true);
    expect(esEditable({ ...t, attendees: [{}] })).toBe(false);
    expect(esEditable({ ...t, eventType: "fromGmail" })).toBe(false);
    expect(esEditable(ev({ date: "2026-12-25" }, { date: "2026-12-26" }))).toBe(false);
    expect(esEditable(ev(t.start, turno("2026-12-16", "09:00", "17:00").end))).toBe(false);
  });
});
