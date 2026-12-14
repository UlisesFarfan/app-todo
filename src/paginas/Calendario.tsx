import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { api, urlApi, type Horario } from "../api";
import { armarHorario, fecha, hora, horariosDelDia, inicioDeSemana, masDias } from "../calendario/semana";
import Confirmar from "../ui/Confirmar";
import { Mas, Siguiente, Volver } from "../ui/iconos";

// token: el del enlace de suscripción; "" si todavía no se creó
type Datos = { token: string; events: Horario[] };
type Abierto = { dia: string; horario?: Horario };

// La semana de trabajo con sus horarios, y el enlace para verla en Google Calendar.
export default function Calendario() {
  const [datos, setDatos] = useState<Datos | null>(null);
  const [lunes, setLunes] = useState(() => inicioDeSemana(new Date()));
  const [error, setError] = useState("");
  const [abierto, setAbierto] = useState<Abierto | null>(null);

  function cargar() {
    setError("");
    api<Datos>("GET", "/api/calendar")
      .then(setDatos)
      .catch((e: Error) => setError(e.message));
  }
  useEffect(cargar, []);

  const hoy = fecha(new Date());
  const dias = Array.from({ length: 7 }, (_, i) => masDias(lunes, i));
  const rango = new Intl.DateTimeFormat("es", { day: "numeric", month: "long", year: "numeric" }).formatRange(dias[0], dias[6]);

  return (
    <div className="w-full px-4 py-4 sm:px-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Calendario</h1>
        <p className="order-last w-full text-gris sm:order-none sm:w-auto">{rango}</p>
        <div className="ml-auto flex items-center gap-1">
          <button className="boton-icono" aria-label="Semana anterior" onClick={() => setLunes(masDias(lunes, -7))}>
            <Volver />
          </button>
          <button className="boton-secundario py-1.5 text-sm" onClick={() => setLunes(inicioDeSemana(new Date()))}>
            Hoy
          </button>
          <button className="boton-icono" aria-label="Semana siguiente" onClick={() => setLunes(masDias(lunes, 7))}>
            <Siguiente />
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 font-bold text-rojo">
          {error}{" "}
          <button className="underline" onClick={cargar}>
            Probar de nuevo
          </button>
        </p>
      )}

      {!datos && !error && <p className="mt-6 text-gris">Buscando tus horarios…</p>}

      {datos && (
        <>
          <div className="mt-4 grid items-start gap-3 lg:grid-cols-7">
            {dias.map((dia) => {
              const esHoy = fecha(dia) === hoy;
              const nombre = dia.toLocaleDateString("es", { weekday: "long", day: "numeric" });
              return (
                <section
                  key={fecha(dia)}
                  aria-label={nombre}
                  aria-current={esHoy ? "date" : undefined}
                  className="min-w-0 rounded-lg bg-pizarra-hondo"
                  style={{ "--marcador": esHoy ? "var(--color-azul)" : "var(--color-borde)" } as CSSProperties}
                >
                  <header className="flex items-center justify-between rounded-t-lg border-b-4 border-(--marcador) py-1 pr-1 pl-3">
                    <h2 className={`min-w-0 truncate font-bold ${esHoy ? "text-azul" : ""}`}>{nombre}</h2>
                    <button className="boton-icono" aria-label={`Agregar horario el ${nombre}`} onClick={() => setAbierto({ dia: fecha(dia) })}>
                      <Mas />
                    </button>
                  </header>
                  <ul className="flex flex-col gap-2 p-2 empty:hidden">
                    {horariosDelDia(datos.events, dia).map((h) => (
                      <li key={h._id}>
                        <button className="ficha w-full p-2.5 text-left" onClick={() => setAbierto({ dia: fecha(new Date(h.start)), horario: h })}>
                          <span className="block text-sm text-gris tabular-nums">
                            {hora(new Date(h.start))} a {hora(new Date(h.end))}
                          </span>
                          <span className="block font-bold break-words">{h.title}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
          <Suscripcion token={datos.token} onCambio={(token) => setDatos((d) => d && { ...d, token })} />
        </>
      )}

      {abierto && (
        <Formulario
          {...abierto}
          onGuardado={() => {
            setAbierto(null);
            cargar();
          }}
          onCerrar={() => setAbierto(null)}
        />
      )}
    </div>
  );
}

function Suscripcion({ token, onCambio }: { token: string; onCambio: (token: string) => void }) {
  const [error, setError] = useState("");
  const [copiado, setCopiado] = useState(false);
  const [cambiando, setCambiando] = useState(false);
  const url = urlApi(`/api/calendar/${token}.ics`);

  function pedirEnlace() {
    setError("");
    setCopiado(false);
    api<{ token: string }>("POST", "/api/calendar/link")
      .then((r) => onCambio(r.token))
      .catch((e: Error) => setError(e.message));
  }

  return (
    <section aria-labelledby="suscripcion" className="mt-8 max-w-2xl">
      <h2 id="suscripcion" className="text-xl font-bold">
        Verlo en Google Calendar
      </h2>
      {token ? (
        <>
          <p className="mt-1 text-gris">
            Copiá el enlace y pegalo en{" "}
            <a
              className="underline hover:text-tinta"
              href="https://calendar.google.com/calendar/r/settings/addbyurl"
              target="_blank"
              rel="noreferrer"
            >
              Google Calendar, «Desde URL»
            </a>
            . Se agrega desde una computadora, no desde la app del celular. Google puede tardar varias horas en mostrar cada cambio.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              readOnly
              value={url}
              aria-label="Enlace de suscripción"
              onFocus={(e) => e.currentTarget.select()}
              className="ficha min-w-0 flex-1 px-3 py-2"
            />
            <button
              className="boton-primario"
              onClick={() =>
                navigator.clipboard.writeText(url).then(
                  () => setCopiado(true),
                  () => setError("El navegador no dejó copiar. Seleccioná el enlace y copialo a mano."),
                )
              }
            >
              <span aria-live="polite">{copiado ? "Copiado" : "Copiar enlace"}</span>
            </button>
          </div>
          <p className="mt-2 text-sm text-gris">
            Quien tenga el enlace puede ver tus horarios.{" "}
            <button className="underline hover:text-tinta" onClick={() => setCambiando(true)}>
              Cambiar enlace
            </button>
          </p>
        </>
      ) : (
        <>
          <p className="mt-1 text-gris">Creá un enlace de suscripción y pegalo en Google Calendar para ver ahí tus horarios.</p>
          <button className="boton-primario mt-3" onClick={pedirEnlace}>
            Crear enlace
          </button>
        </>
      )}
      {error && (
        <p role="alert" className="mt-3 font-bold text-rojo">
          {error}
        </p>
      )}
      <Confirmar
        abierto={cambiando}
        titulo="¿Cambiar el enlace?"
        texto="El enlace actual deja de funcionar: vas a tener que agregar el nuevo en Google Calendar."
        accion="Cambiar enlace"
        onConfirmar={pedirEnlace}
        onCerrar={() => setCambiando(false)}
      />
    </section>
  );
}

// Crear, cambiar o borrar un horario. Queda abierto hasta que se guarda, así no se pierde lo escrito.
function Formulario({ dia, horario, onGuardado, onCerrar }: Abierto & { onGuardado: () => void; onCerrar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  function mandar(metodo: string, ruta: string, body?: unknown) {
    setGuardando(true);
    setError("");
    api(metodo, ruta, body)
      .then(onGuardado)
      .catch((e: Error) => {
        setError(e.message);
        setGuardando(false);
      });
  }

  function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const campo = (n: string) => String(f.get(n));
    mandar(horario ? "PATCH" : "POST", "/api/event", {
      _id: horario?._id,
      title: campo("titulo"),
      ...armarHorario(campo("dia"), campo("desde"), campo("hasta")),
    });
  }

  const input = "mt-1 w-full min-w-0 rounded-md border border-borde bg-papel px-3 py-2";
  return (
    <dialog
      ref={ref}
      onClose={onCerrar}
      aria-labelledby="horario-titulo"
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-lg border border-borde bg-papel p-6 text-tinta backdrop:bg-black/50"
    >
      <h2 id="horario-titulo" className="text-xl font-bold">
        {horario ? "Editar horario" : "Horario nuevo"}
      </h2>
      <form onSubmit={guardar} className="mt-4 grid grid-cols-2 gap-3">
        <label className="col-span-2">
          Título
          <input name="titulo" required maxLength={200} defaultValue={horario?.title} autoFocus className={input} />
        </label>
        <label className="col-span-2">
          Día
          <input name="dia" type="date" required defaultValue={dia} className={input} />
        </label>
        <label>
          Desde
          <input name="desde" type="time" required defaultValue={horario ? hora(new Date(horario.start)) : "09:00"} className={input} />
        </label>
        <label>
          Hasta
          <input name="hasta" type="time" required defaultValue={horario ? hora(new Date(horario.end)) : "17:00"} className={input} />
        </label>
        <p className="col-span-2 text-sm text-gris">Si termina antes de la hora de inicio, se toma como del día siguiente.</p>
        {error && (
          <p role="alert" className="col-span-2 font-bold text-rojo">
            {error}
          </p>
        )}
        <div className="col-span-2 mt-3 flex flex-wrap justify-end gap-3">
          {horario && (
            <button
              type="button"
              className="boton-secundario mr-auto text-rojo"
              disabled={guardando}
              onClick={() => mandar("DELETE", `/api/event/${horario._id}`)}
            >
              Borrar
            </button>
          )}
          <button type="button" className="boton-secundario" onClick={onCerrar}>
            Cancelar
          </button>
          <button className="boton-primario" disabled={guardando}>
            Guardar
          </button>
        </div>
      </form>
    </dialog>
  );
}
