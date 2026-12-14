import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { hasGrantedAllScopesGoogle, useGoogleLogin } from "@react-oauth/google";
import { ErrorApi } from "../api";
import { borrarEvento, guardarEvento, listarEventos, permiso, SCOPE } from "../calendario/google";
import { armarHorario, esEditable, eventosDelDia, fecha, hora, horarioEnDia, inicioDeSemana, instante, masDias, type Evento } from "../calendario/semana";
import { useSesion } from "../sesion";
import { Mas, Siguiente, Volver } from "../ui/iconos";

type Abierto = { dia: string; evento?: Evento };

const SIN_PERMISO = "Google no dio el permiso para usar tu calendario. Probá de nuevo y aceptalo.";

// La semana de trabajo con sus horarios: son los eventos del Google Calendar del usuario.
export default function Calendario() {
  const { usuario } = useSesion();
  const [conectado, setConectado] = useState(() => permiso.leer() !== null);
  const [lunes, setLunes] = useState(() => inicioDeSemana(new Date()));
  const [eventos, setEventos] = useState<Evento[] | null>(null);
  const [error, setError] = useState("");
  const [abierto, setAbierto] = useState<Abierto | null>(null);
  // sube cuando se guarda algo, para volver a pedir la semana
  const [cambios, setCambios] = useState(0);

  const conectar = useGoogleLogin({
    scope: SCOPE,
    overrideScope: true,
    prompt: "",
    hint: usuario?.email,
    onSuccess: (r) => {
      if (!hasGrantedAllScopesGoogle(r, SCOPE)) return setError(SIN_PERMISO);
      permiso.guardar(r.access_token, r.expires_in);
      setError("");
      setConectado(true);
    },
    onError: () => setError(SIN_PERMISO),
    onNonOAuthError: () => setError("La ventana de Google se cerró o el navegador la bloqueó. Probá de nuevo."),
  });

  useEffect(() => {
    if (!conectado) return;
    let vigente = true;
    const cargar = () =>
      listarEventos(lunes, masDias(lunes, 7))
        .then((es) => {
          if (!vigente) return;
          setEventos(es);
          setError("");
        })
        .catch((e: Error) => {
          if (!vigente) return;
          if (e instanceof ErrorApi && e.status === 401) setConectado(false);
          setError(e.message);
        });
    cargar();
    // al volver de Google Calendar en otra pestaña se ven los cambios hechos allá
    window.addEventListener("focus", cargar);
    return () => {
      vigente = false;
      window.removeEventListener("focus", cargar);
    };
  }, [conectado, lunes, cambios]);

  function irA(semana: Date) {
    if (semana.getTime() === lunes.getTime()) return;
    setEventos(null);
    setLunes(semana);
  }

  const hoy = fecha(new Date());
  const dias = Array.from({ length: 7 }, (_, i) => masDias(lunes, i));
  const mes = new Intl.DateTimeFormat("es", { day: "numeric", month: "long", year: "numeric" }).formatRange(dias[0], dias[6]);

  return (
    <div className="w-full px-4 py-4 sm:px-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Calendario</h1>
        {conectado && (
          <>
            <p className="order-last w-full text-gris sm:order-none sm:w-auto">{mes}</p>
            <div className="ml-auto flex items-center gap-1">
              <button className="boton-icono" aria-label="Semana anterior" onClick={() => irA(masDias(lunes, -7))}>
                <Volver />
              </button>
              <button className="boton-secundario py-1.5 text-sm" onClick={() => irA(inicioDeSemana(new Date()))}>
                Hoy
              </button>
              <button className="boton-icono" aria-label="Semana siguiente" onClick={() => irA(masDias(lunes, 7))}>
                <Siguiente />
              </button>
            </div>
          </>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 font-bold text-rojo">
          {error}
        </p>
      )}

      {!conectado && (
        <div className="mt-6 max-w-prose">
          <p className="text-gris">
            Conectá tu Google Calendar para ver tu semana y anotar horarios. Lo que cargues acá aparece allá, y al revés. Google pide el
            permiso cada una hora.
          </p>
          <button className="boton-primario mt-4" onClick={() => conectar()}>
            Conectar Google Calendar
          </button>
        </div>
      )}

      {conectado && eventos === null && !error && <p className="mt-6 text-gris">Buscando tus horarios…</p>}

      {conectado && eventos && (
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
                  {eventosDelDia(eventos, dia).map((e) => {
                    const contenido = (
                      <>
                        <span className="block text-sm text-gris tabular-nums">{horarioEnDia(e, dia)}</span>
                        <span className="block font-bold break-words">{e.summary || "Sin título"}</span>
                      </>
                    );
                    return (
                      <li key={e.id}>
                        {esEditable(e) ? (
                          <button
                            className="ficha w-full p-2.5 text-left"
                            onClick={() => setAbierto({ dia: fecha(instante(e.start)), evento: e })}
                          >
                            {contenido}
                          </button>
                        ) : (
                          <a className="ficha block p-2.5" href={e.htmlLink} target="_blank" rel="noreferrer">
                            {contenido}
                            <span className="block text-sm text-gris underline">Abrir en Google</span>
                          </a>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {abierto && (
        <Formulario
          {...abierto}
          conectado={conectado}
          onConectar={() => conectar()}
          onVencido={() => setConectado(false)}
          onGuardado={() => {
            setAbierto(null);
            setCambios((n) => n + 1);
          }}
          onCerrar={() => setAbierto(null)}
        />
      )}
    </div>
  );
}

type Props = Abierto & {
  conectado: boolean;
  onConectar: () => void;
  onVencido: () => void;
  onGuardado: () => void;
  onCerrar: () => void;
};

// Crear, cambiar o borrar un horario. Queda abierto hasta que Google lo guarda, así no se pierde lo escrito.
function Formulario({ dia, evento, conectado, onConectar, onVencido, onGuardado, onCerrar }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  async function mandar(pedido: () => Promise<unknown>) {
    setGuardando(true);
    setError("");
    try {
      await pedido();
      onGuardado();
    } catch (e) {
      if (e instanceof ErrorApi && e.status === 401) onVencido();
      setError((e as Error).message);
      setGuardando(false);
    }
  }

  function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const campo = (n: string) => String(f.get(n)).trim();
    if (!campo("titulo")) return setError("Escribí un título.");
    if (campo("desde") === campo("hasta")) return setError("La hora de fin tiene que ser distinta a la de inicio.");
    mandar(() => guardarEvento({ summary: campo("titulo"), ...armarHorario(campo("dia"), campo("desde"), campo("hasta")) }, evento?.id));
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
        {evento ? "Editar horario" : "Horario nuevo"}
      </h2>
      <form onSubmit={guardar} className="mt-4 grid grid-cols-2 gap-3">
        <label className="col-span-2">
          Título
          <input name="titulo" required maxLength={200} defaultValue={evento?.summary} autoFocus className={input} />
        </label>
        <label className="col-span-2">
          Día
          <input name="dia" type="date" required defaultValue={dia} className={input} />
        </label>
        <label>
          Desde
          <input name="desde" type="time" required defaultValue={evento ? hora(instante(evento.start)) : "09:00"} className={input} />
        </label>
        <label>
          Hasta
          <input name="hasta" type="time" required defaultValue={evento ? hora(instante(evento.end)) : "17:00"} className={input} />
        </label>
        <p className="col-span-2 text-sm text-gris">Si termina antes de la hora de inicio, se toma como del día siguiente.</p>
        {error && (
          <p role="alert" className="col-span-2 font-bold text-rojo">
            {error}
          </p>
        )}
        <div className="col-span-2 mt-3 flex flex-wrap justify-end gap-3">
          {evento && conectado && (
            <button type="button" className="boton-secundario mr-auto text-rojo" disabled={guardando} onClick={() => mandar(() => borrarEvento(evento.id))}>
              Borrar
            </button>
          )}
          <button type="button" className="boton-secundario" onClick={onCerrar}>
            Cancelar
          </button>
          {conectado ? (
            // con key son dos botones: si React reusara el mismo, el clic de reconectar enviaría el formulario
            <button key="guardar" className="boton-primario" disabled={guardando}>
              Guardar
            </button>
          ) : (
            <button
              key="conectar"
              type="button"
              className="boton-primario"
              onClick={() => {
                setError("");
                onConectar();
              }}
            >
              Volver a conectar
            </button>
          )}
        </div>
      </form>
    </dialog>
  );
}
