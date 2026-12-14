// Las cuentas de fechas del calendario, en la hora local del navegador.

type Punto = { date?: string; dateTime?: string };

// Un evento como lo da la API de Google Calendar; los de todo el día traen date en vez de dateTime.
export type Evento = {
  id: string;
  summary?: string;
  start: Punto;
  end: Punto;
  htmlLink: string;
  eventType?: string;
  attendees?: unknown[];
};

const DIA = 24 * 60 * 60 * 1000;
const dos = (n: number) => String(n).padStart(2, "0");

export const masDias = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const inicioDeSemana = (d: Date) => masDias(d, -((d.getDay() + 6) % 7));

// Como los usan <input type="date"> y <input type="time">.
export const fecha = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const hora = (d: Date) => `${dos(d.getHours())}:${dos(d.getMinutes())}`;

// Sin "T00:00", new Date lee la fecha sola como UTC y puede caer en el día anterior.
export const instante = (p: Punto) => new Date(p.dateTime ?? `${p.date}T00:00`);

export function eventosDelDia(eventos: Evento[], dia: Date) {
  return eventos.filter((e) => {
    const inicio = instante(e.start);
    return inicio < masDias(dia, 1) && (inicio >= dia || instante(e.end) > dia);
  });
}

export function horarioEnDia(e: Evento, dia: Date) {
  const inicio = instante(e.start);
  const fin = instante(e.end);
  return inicio <= dia && fin >= masDias(dia, 1) ? "Todo el día" : `${hora(inicio)} a ${hora(fin)}`;
}

// El formulario tiene un día y dos horas: lo que no entra ahí, o tiene invitados, se edita en Google.
export function esEditable(e: Evento) {
  const dura = instante(e.end).getTime() - instante(e.start).getTime();
  return !!e.start.dateTime && dura > 0 && dura < DIA && !e.attendees && (e.eventType ?? "default") === "default";
}

// De 22:00 a 06:00 termina al día siguiente.
export function armarHorario(dia: string, desde: string, hasta: string) {
  const inicio = new Date(`${dia}T${desde}`);
  const fin = new Date(`${dia}T${hasta}`);
  if (fin < inicio) fin.setDate(fin.getDate() + 1);
  return { start: { dateTime: inicio.toISOString() }, end: { dateTime: fin.toISOString() } };
}
