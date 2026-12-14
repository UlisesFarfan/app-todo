// El calendario principal del usuario en Google. No hay copia en nuestra API: lo que se ve
// acá es lo que está en Google, así no hay dos versiones para emparejar.
import { ErrorApi } from "../api";
import type { Evento } from "./semana";

const EVENTOS = "https://www.googleapis.com/calendar/v3/calendars/primary/events";
const CLAVE = "permiso_google_calendar";

export const SCOPE = "https://www.googleapis.com/auth/calendar.events.owned";

// shortcut: el permiso dura una hora y hay que volver a conectar; para que quede fijo, flujo con
// código y refresh token guardado en la API (necesita el client secret de Google).
export const permiso = {
  leer: (): string | null => {
    const p = JSON.parse(sessionStorage.getItem(CLAVE) ?? "null");
    return p && p.vence > Date.now() ? p.token : null;
  },
  guardar: (token: string, segundos: number) =>
    sessionStorage.setItem(CLAVE, JSON.stringify({ token, vence: Date.now() + segundos * 1000 })),
  borrar: () => sessionStorage.removeItem(CLAVE),
};

async function google<T>(metodo: string, ruta: string, body?: unknown): Promise<T> {
  const vencido = () => {
    permiso.borrar();
    return new ErrorApi(401, "El permiso de Google Calendar venció. Conectalo de nuevo.");
  };
  const token = permiso.leer();
  if (!token) throw vencido();
  let res: Response;
  try {
    res = await fetch(EVENTOS + ruta, {
      method: metodo,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ErrorApi(0, "No hay conexión con Google Calendar. Revisá tu internet y probá de nuevo.");
  }
  if (res.status === 401) throw vencido();
  // borrar responde 204, sin cuerpo
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ErrorApi(res.status, `Google Calendar rechazó el pedido: ${json?.error?.message ?? res.status}`);
  return json as T;
}

export async function listarEventos(desde: Date, hasta: Date) {
  const q = new URLSearchParams({
    timeMin: desde.toISOString(),
    timeMax: hasta.toISOString(),
    singleEvents: "true",
    orderBy: "startTime",
    maxResults: "2500",
    fields: "items(id,summary,start,end,htmlLink,eventType,attendees(self))",
  });
  return (await google<{ items?: Evento[] }>("GET", `?${q}`)).items ?? [];
}

export type DatosEvento = Pick<Evento, "summary" | "start" | "end">;

// PATCH solo cambia lo que se manda: la descripción o el lugar puestos en Google quedan.
export const guardarEvento = (datos: DatosEvento, id?: string) =>
  id ? google("PATCH", `/${encodeURIComponent(id)}`, datos) : google("POST", "", datos);

export const borrarEvento = (id: string) => google("DELETE", `/${encodeURIComponent(id)}`);
