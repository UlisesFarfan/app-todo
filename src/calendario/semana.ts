// Las cuentas de fechas del calendario, en la hora local del navegador.
import type { Horario } from "../api";

const dos = (n: number) => String(n).padStart(2, "0");

export const masDias = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const inicioDeSemana = (d: Date) => masDias(d, -((d.getDay() + 6) % 7));

// Como los usan <input type="date"> y <input type="time">.
export const fecha = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const hora = (d: Date) => `${dos(d.getHours())}:${dos(d.getMinutes())}`;

// Uno que cruza la medianoche aparece en los dos días.
export function horariosDelDia(horarios: Horario[], dia: Date) {
  return horarios.filter((h) => new Date(h.start) < masDias(dia, 1) && new Date(h.end) > dia);
}

// De 22:00 a 06:00 termina al día siguiente.
export function armarHorario(dia: string, desde: string, hasta: string) {
  const inicio = new Date(`${dia}T${desde}`);
  const fin = new Date(`${dia}T${hasta}`);
  if (fin < inicio) fin.setDate(fin.getDate() + 1);
  return { start: inicio.toISOString(), end: fin.toISOString() };
}
