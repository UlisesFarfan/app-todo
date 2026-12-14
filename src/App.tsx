import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router";
import { tr, useIdioma } from "./idioma";
import { useSesion } from "./sesion";
import Calendario from "./paginas/Calendario";
import Inicio from "./paginas/Inicio";
import Tableros from "./paginas/Tableros";
import TableroPagina from "./paginas/TableroPagina";
import Marco from "./ui/Marco";

export default function App() {
  const { usuario, cargando } = useSesion();
  const idioma = useIdioma();
  useEffect(() => {
    document.documentElement.lang = idioma;
  }, [idioma]);
  if (cargando) return <p className="p-6 text-gris">{tr("Abriendo tu pizarra…")}</p>;
  // sin sesión, cualquier dirección muestra la portada
  if (!usuario) return <Inicio />;
  return (
    <Routes>
      <Route element={<Marco />}>
        <Route index element={<Tableros />} />
        <Route path="t/:id" element={<TableroPagina />} />
        <Route path="calendario" element={<Calendario />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
