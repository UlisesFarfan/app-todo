// Las cuentas de fechas del calendario, en la hora local del navegador.
import type { Horario } from "../api";

const dos = (n: number) => String(n).padStart(2, "0");

export const masDias = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const inicioDeSemana = (d: Date) => masDias(d, -((d.getDay() + 6) % 7));

// Como los usan <input type="date"> y <input type="time">.
export const fecha = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const hora = (d: Date) => `${dos(d.getHours())}:${dos(d.getMinutes())}`;

function empiezaEl(h: Horario, dia: Date) {
  const primero = new Date(h.start);
  if (fecha(dia) < fecha(primero) || h.skip?.includes(fecha(dia))) return false;
  if (h.repeat === "daily") return true;
  if (h.repeat === "weekly") return h.days?.includes(dia.getDay()) ?? false;
  // el 31 se saltea los meses cortos, igual que en Google Calendar
  if (h.repeat === "monthly") return dia.getDate() === primero.getDate();
  return fecha(dia) === fecha(primero);
}

// Los turnos de un día, con las repeticiones. El que cruza la medianoche aparece en los dos días.
// shortcut: repite en la hora de este navegador; si se usa viajando, calcular en la zona guardada (tz).
export function turnosDelDia(horarios: Horario[], dia: Date) {
  return [masDias(dia, -1), dia]
    .flatMap((d) =>
      horarios
        .filter((h) => empiezaEl(h, d))
        .map((horario) => ({ horario, ...armarHorario(fecha(d), hora(new Date(horario.start)), hora(new Date(horario.end))) })),
    )
    .filter((t) => new Date(t.end) > dia)
    .sort((a, b) => a.start.localeCompare(b.start));
}

// El primero de los días elegidos (0 es domingo), desde esa fecha: ahí empieza a repetirse.
export function primerDia(dia: string, dias: number[]) {
  const desde = new Date(`${dia}T00:00`);
  for (let i = 0; i < 7; i++) if (dias.includes(masDias(desde, i).getDay())) return fecha(masDias(desde, i));
  return dia;
}

// De 22:00 a 06:00 termina al día siguiente.
export function armarHorario(dia: string, desde: string, hasta: string) {
  const inicio = new Date(`${dia}T${desde}`);
  const fin = new Date(`${dia}T${hasta}`);
  if (fin < inicio) fin.setDate(fin.getDate() + 1);
  return { start: inicio.toISOString(), end: fin.toISOString() };
}
