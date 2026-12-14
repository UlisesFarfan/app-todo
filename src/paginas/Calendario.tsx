import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { api, urlApi, type Horario, type Repite } from "../api";
import { armarHorario, fecha, hora, inicioDeSemana, masDias, primerDia, turnosDelDia } from "../calendario/semana";
import { idioma, tr, type Texto } from "../idioma";
import Confirmar from "../ui/Confirmar";
import { Mas, Siguiente, Volver } from "../ui/iconos";

// token: el del enlace de suscripción; "" si todavía no se creó
type Datos = { token: string; events: Horario[] };
const REPITE: [Repite, Texto][] = [
  ["", "No se repite"],
  ["daily", "Todos los días"],
  ["weekly", "Todas las semanas"],
  ["monthly", "Todos los meses"],
];
// en el orden de la semana; el número es el de getDay()
const DIAS: [number, Texto][] = [
  [1, "lunes"],
  [2, "martes"],
  [3, "miércoles"],
  [4, "jueves"],
  [5, "viernes"],
  [6, "sábado"],
  [0, "domingo"],
];

// dia: el que se tocó; en un horario que se repite, el de esa repetición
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
  const rango = new Intl.DateTimeFormat(idioma(), { day: "numeric", month: "long", year: "numeric" }).formatRange(dias[0], dias[6]);

  return (
    <div className="w-full px-4 py-4 sm:px-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">{tr("Calendario")}</h1>
        <p className="order-last w-full text-gris sm:order-none sm:w-auto">{rango}</p>
        <div className="ml-auto flex items-center gap-1">
          <button className="boton-icono" aria-label={tr("Semana anterior")} onClick={() => setLunes(masDias(lunes, -7))}>
            <Volver />
          </button>
          <button className="boton-secundario py-1.5 text-sm" onClick={() => setLunes(inicioDeSemana(new Date()))}>
            {tr("Hoy")}
          </button>
          <button className="boton-icono" aria-label={tr("Semana siguiente")} onClick={() => setLunes(masDias(lunes, 7))}>
            <Siguiente />
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 font-bold text-rojo">
          {error}{" "}
          <button className="underline" onClick={cargar}>
            {tr("Probar de nuevo")}
          </button>
        </p>
      )}

      {!datos && !error && <p className="mt-6 text-gris">{tr("Buscando tus horarios…")}</p>}

      {datos && (
        <>
          <div className="mt-4 grid items-start gap-3 lg:grid-cols-7">
            {dias.map((dia) => {
              const esHoy = fecha(dia) === hoy;
              const semana = dia.toLocaleDateString(idioma(), { weekday: "long" }).replace("-feira", "");
              const nombre = `${semana} ${dia.getDate()}`;
              return (
                <section
                  key={fecha(dia)}
                  aria-label={nombre}
                  aria-current={esHoy ? "date" : undefined}
                  className="min-w-0 rounded-lg bg-pizarra-hondo"
                  style={{ "--marcador": esHoy ? "var(--color-azul)" : "var(--color-borde)" } as CSSProperties}
                >
                  <header className="flex items-center justify-between rounded-t-lg border-b-4 border-(--marcador) py-1 pr-1 pl-3">
                    <h2 className={`flex min-w-0 gap-1 font-bold ${esHoy ? "text-azul" : ""}`}>
                      <span className="truncate">{semana}</span> {dia.getDate()}
                    </h2>
                    <button className="boton-icono" aria-label={tr("Agregar horario el {0}", nombre)} onClick={() => setAbierto({ dia: fecha(dia) })}>
                      <Mas />
                    </button>
                  </header>
                  <ul className="flex flex-col gap-2 p-2 empty:hidden">
                    {turnosDelDia(datos.events, dia).map(({ horario: h, start, end }) => (
                      <li key={h._id + start}>
                        <button className="ficha w-full p-2.5 text-left" onClick={() => setAbierto({ dia: fecha(new Date(start)), horario: h })}>
                          <span className="block text-sm text-gris tabular-nums">
                            {tr("{0} a {1}", hora(new Date(start)), hora(new Date(end)))}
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
        {tr("Verlo en Google Calendar")}
      </h2>
      {token ? (
        <>
          <p className="mt-1 text-gris">
            {tr("Copiá el enlace y pegalo en")}{" "}
            <a
              className="underline hover:text-tinta"
              href="https://calendar.google.com/calendar/r/settings/addbyurl"
              target="_blank"
              rel="noreferrer"
            >
              {tr("Google Calendar, «Desde URL»")}
            </a>
            . {tr("Se agrega desde una computadora, no desde la app del celular. Google puede tardar varias horas en mostrar cada cambio.")}
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              readOnly
              value={url}
              aria-label={tr("Enlace de suscripción")}
              onFocus={(e) => e.currentTarget.select()}
              className="ficha min-w-0 flex-1 px-3 py-2"
            />
            <button
              className="boton-primario"
              onClick={() =>
                navigator.clipboard.writeText(url).then(
                  () => setCopiado(true),
                  () => setError(tr("El navegador no dejó copiar. Seleccioná el enlace y copialo a mano.")),
                )
              }
            >
              <span aria-live="polite">{tr(copiado ? "Copiado" : "Copiar enlace")}</span>
            </button>
          </div>
          <p className="mt-2 text-sm text-gris">
            {tr("Quien tenga el enlace puede ver tus horarios.")}{" "}
            <button className="underline hover:text-tinta" onClick={() => setCambiando(true)}>
              {tr("Cambiar enlace")}
            </button>
          </p>
        </>
      ) : (
        <>
          <p className="mt-1 text-gris">{tr("Creá un enlace de suscripción y pegalo en Google Calendar para ver ahí tus horarios.")}</p>
          <button className="boton-primario mt-3" onClick={pedirEnlace}>
            {tr("Crear enlace")}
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
        titulo={tr("¿Cambiar el enlace?")}
        texto={tr("El enlace actual deja de funcionar: vas a tener que agregar el nuevo en Google Calendar.")}
        accion={tr("Cambiar enlace")}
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
  const [todas, setTodas] = useState(false);
  // editando una sola repetición: las demás no se tocan
  const soloEste = !!horario?.repeat && !todas;
  const [repiteTodas, setRepite] = useState<Repite>(horario?.repeat ?? "");
  const repite = soloEste ? "" : repiteTodas;
  const [borrando, setBorrando] = useState(false);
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
    const dias = f.getAll("dias").map(Number);
    if (repite === "weekly" && dias.length === 0) return setError(tr("Elegí qué días de la semana se repite."));
    const empieza = repite === "weekly" ? primerDia(campo("dia"), dias) : campo("dia");
    mandar(horario ? "PATCH" : "POST", "/api/event", {
      _id: horario?._id,
      date: soloEste ? dia : undefined,
      title: campo("titulo"),
      ...armarHorario(empieza, campo("desde"), campo("hasta")),
      repeat: repite,
      days: dias,
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
  }

  const borrar = () => mandar("DELETE", `/api/event/${horario!._id}${soloEste ? `?date=${dia}` : ""}`);

  const input = "mt-1 w-full min-w-0 rounded-md border border-borde bg-papel px-3 py-2";
  return (
    <>
      <dialog
        ref={ref}
        onClose={onCerrar}
        aria-labelledby="horario-titulo"
        className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-lg border border-borde bg-papel p-6 text-tinta backdrop:bg-black/50"
      >
        <h2 id="horario-titulo" className="text-xl font-bold">
          {tr(horario ? "Editar horario" : "Horario nuevo")}
        </h2>
        <form onSubmit={guardar} className="mt-4 grid grid-cols-2 gap-3">
          {horario?.repeat && (
            <fieldset className="col-span-2">
              <legend>{tr("Aplicar a")}</legend>
              <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
                <label className="flex items-center gap-2 py-1">
                  <input type="radio" name="alcance" checked={!todas} onChange={() => setTodas(false)} className="size-4 accent-accion" />
                  {tr("Solo este día")}
                </label>
                <label className="flex items-center gap-2 py-1">
                  <input type="radio" name="alcance" checked={todas} onChange={() => setTodas(true)} className="size-4 accent-accion" />
                  {tr("Todas las repeticiones")}
                </label>
              </div>
            </fieldset>
          )}
          <label className="col-span-2">
            {tr("Título")}
            <input name="titulo" required maxLength={200} defaultValue={horario?.title} autoFocus className={input} />
          </label>
          <label className="col-span-2">
            {tr(repite ? "Empieza el" : "Día")}
            <input
              // con key cambia entre el día tocado y el primero de la serie
              key={String(todas)}
              name="dia"
              type="date"
              required
              defaultValue={todas && horario ? fecha(new Date(horario.start)) : dia}
              className={input}
            />
          </label>
          <label>
            {tr("Desde")}
            <input name="desde" type="time" required defaultValue={horario ? hora(new Date(horario.start)) : "09:00"} className={input} />
          </label>
          <label>
            {tr("Hasta")}
            <input name="hasta" type="time" required defaultValue={horario ? hora(new Date(horario.end)) : "17:00"} className={input} />
          </label>
          <p className="col-span-2 text-sm text-gris">{tr("Si termina antes de la hora de inicio, se toma como del día siguiente.")}</p>
          {!soloEste && (
            <label className="col-span-2">
              {tr("Se repite")}
              <select value={repite} onChange={(e) => setRepite(e.target.value as Repite)} className={input}>
                {REPITE.map(([valor, texto]) => (
                  <option key={valor} value={valor}>
                    {tr(texto)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {repite === "weekly" && (
            <fieldset className="col-span-2">
              <legend>{tr("Qué días")}</legend>
              <div className="mt-1 grid grid-cols-7 gap-1">
                {DIAS.map(([n, nombre]) => (
                  <label
                    key={n}
                    className="cursor-pointer rounded-md border border-borde py-2 text-center text-xs font-bold select-none min-[360px]:text-sm has-checked:border-accion has-checked:bg-accion has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-azul"
                  >
                    <input
                      type="checkbox"
                      name="dias"
                      value={n}
                      aria-label={tr(nombre)}
                      defaultChecked={(horario?.days ?? [new Date(`${dia}T00:00`).getDay()]).includes(n)}
                      className="sr-only"
                    />
                    <span aria-hidden="true">{tr(nombre).slice(0, 3)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {todas && <p className="col-span-2 text-sm text-gris">{tr("Los cambios valen para todas las repeticiones, también las pasadas.")}</p>}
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
                onClick={() => (todas ? setBorrando(true) : borrar())}
              >
                {tr("Borrar")}
              </button>
            )}
            <button type="button" className="boton-secundario" onClick={onCerrar}>
              {tr("Cancelar")}
            </button>
            <button className="boton-primario" disabled={guardando}>
              {tr("Guardar")}
            </button>
          </div>
        </form>
      </dialog>
      <Confirmar
        abierto={borrando}
        titulo={tr("¿Borrar «{0}»?", horario?.title ?? "")}
        texto={tr("Se borran todas sus repeticiones, también las pasadas. No se puede deshacer.")}
        accion={tr("Borrar todas")}
        onConfirmar={borrar}
        onCerrar={() => setBorrando(false)}
      />
    </>
  );
}
