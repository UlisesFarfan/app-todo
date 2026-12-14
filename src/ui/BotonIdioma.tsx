import { cambiarIdioma, idioma } from "../idioma";

// Muestra el idioma al que cambia. recargar: en la portada, porque el botón de Google
// solo toma el idioma al abrir la página.
export function BotonIdioma({ recargar }: { recargar?: boolean }) {
  const aPortugues = idioma() === "es";
  return (
    <button
      className="boton-icono text-sm font-bold"
      lang={aPortugues ? "pt-BR" : "es"}
      aria-label={aPortugues ? "Mudar para português do Brasil" : "Cambiar a español"}
      onClick={() => {
        cambiarIdioma(aPortugues ? "pt-BR" : "es");
        if (recargar) location.reload();
      }}
    >
      {aPortugues ? "PT" : "ES"}
    </button>
  );
}
