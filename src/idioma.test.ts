import { afterEach, describe, expect, it } from "vitest";
import { cambiarIdioma, PORTUGUES, tr, type Texto } from "./idioma";

afterEach(() => cambiarIdioma("es"));

describe("tr", () => {
  it("traduce y pone los valores, también si tienen llaves o $", () => {
    expect(tr("¿Borrar «{0}»?", "$& {1}")).toBe("¿Borrar «$& {1}»?");
    cambiarIdioma("pt-BR");
    expect(tr("{0} a {1}", "08:00", "17:00")).toBe("08:00 às 17:00");
  });

  it("un mensaje de la API que no está traducido queda en español", () => {
    cambiarIdioma("pt-BR");
    expect(tr("Mensaje nuevo." as Texto)).toBe("Mensaje nuevo.");
  });

  it("cada traducción usa los mismos valores que el original", () => {
    const valores = (s: string) => (s.match(/\{\d\}/g) ?? []).sort();
    for (const [es, pt] of Object.entries(PORTUGUES)) expect(valores(pt), es).toEqual(valores(es));
  });
});
