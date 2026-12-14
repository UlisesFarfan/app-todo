import { useSyncExternalStore } from "react";

// La app está escrita en español, y cada texto es la clave de su traducción. Los mensajes de
// la API también llegan en español y se traducen acá (ver api.ts): si falta uno, se ve en español.
const PT = {
  // portada y barra de arriba
  "Abriendo tu pizarra…": "Abrindo sua Pizarra…",
  "Tu día, en fichas.": "Seu dia, em cartões.",
  "Armá un tablero por proyecto, sumá las columnas que necesites y arrastrá cada tarea hasta Hecho. Se guarda solo.":
    "Crie um quadro por projeto, adicione as colunas de que precisar e arraste cada tarefa até Feito. Tudo é salvo sozinho.",
  "Google no respondió. Probá de nuevo.": "O Google não respondeu. Tente de novo.",
  "Hecha por": "Feita por",
  "El código está en": "O código está no",
  Pendiente: "Pendente",
  Haciendo: "Fazendo",
  Hecho: "Feito",
  "Responder los mails": "Responder e-mails",
  "Llamar al dentista": "Ir ao dentista",
  "Terminar el informe": "Fechar relatório",
  "Ordenar fotos": "Organizar fotos",
  "Pagar la luz": "Pagar a luz",
  "Pizarra, ir a tus tableros": "Pizarra, ir para seus quadros",
  Calendario: "Calendário",
  Salir: "Sair",
  "Usar tema claro": "Usar tema claro",
  "Usar tema oscuro": "Usar tema escuro",

  // varios
  Cancelar: "Cancelar",
  Guardar: "Salvar",
  Borrar: "Excluir",
  "Probar de nuevo": "Tentar de novo",
  "Sin nombre": "Sem nome",

  // tableros
  "Tus tableros": "Seus quadros",
  "Nombre del tablero nuevo": "Nome do novo quadro",
  "Nombre del tablero nuevo, por ejemplo Mudanza": "Nome do novo quadro, por exemplo Mudança",
  "Crear tablero": "Criar quadro",
  "Buscando tus tableros…": "Buscando seus quadros…",
  "Todavía no tenés tableros. Escribí un nombre arriba y creá el primero: después le sumás columnas y fichas.":
    "Você ainda não tem quadros. Escreva um nome acima e crie o primeiro: depois você adiciona colunas e cartões.",
  "Volver a tus tableros": "Voltar para seus quadros",
  "Abriendo el tablero…": "Abrindo o quadro…",
  "Nombre del tablero": "Nome do quadro",
  "Renombrar tablero": "Renomear quadro",
  "Borrar tablero": "Excluir quadro",
  "No se guardó el último cambio.": "A última alteração não foi salva.",
  "El tablero volvió a como está guardado.": "O quadro voltou a como estava salvo.",
  Entendido: "Entendi",
  "Columna nueva": "Nova coluna",
  "Agregar columna": "Adicionar coluna",
  "Empezá con una columna, por ejemplo Pendiente.": "Comece com uma coluna, por exemplo Pendente.",
  "{0} fichas": "{0} cartões",
  "¿Borrar la columna «{0}»?": "Excluir a coluna “{0}”?",
  "¿Borrar el tablero «{0}»?": "Excluir o quadro “{0}”?",
  "Se borran también sus {0} fichas. No se puede deshacer.": "Os {0} cartões dela também serão excluídos. Não é possível desfazer.",
  "Se borran todas sus columnas y fichas. No se puede deshacer.":
    "Todas as colunas e cartões dele serão excluídos. Não é possível desfazer.",
  "Borrar columna": "Excluir coluna",
  "Columna {0}": "Coluna {0}",
  "Mover columna {0}": "Mover coluna {0}",
  "Renombrar columna {0}": "Renomear coluna {0}",
  "Borrar columna {0}": "Excluir coluna {0}",
  "Nombre de la columna": "Nome da coluna",
  "Agregar ficha": "Adicionar cartão",
  "Ficha: {0}": "Cartão: {0}",
  vacía: "vazio",
  "Ficha vacía": "Cartão vazio",
  "Editar ficha": "Editar cartão",
  "Borrar ficha": "Excluir cartão",
  "Texto de la ficha": "Texto do cartão",
  "Escribí la tarea": "Escreva a tarefa",
  "Levantaste el elemento. Movelo con las flechas.": "Você pegou o item. Mova com as setas.",
  "Moviendo.": "Movendo.",
  "Lo soltaste.": "Você soltou o item.",
  "Cancelaste el movimiento: quedó donde estaba.": "Você cancelou o movimento: ficou onde estava.",
  "Para moverlo, apretá espacio o Enter, usá las flechas y volvé a apretar espacio o Enter para soltarlo. Escape cancela.":
    "Para mover, aperte espaço ou Enter, use as setas e aperte espaço ou Enter de novo para soltar. Escape cancela.",

  // calendario
  "Semana anterior": "Semana anterior",
  Hoy: "Hoje",
  "Semana siguiente": "Próxima semana",
  "Buscando tus horarios…": "Buscando seus horários…",
  "Agregar horario el {0}": "Adicionar horário: {0}",
  "{0} a {1}": "{0} às {1}",
  "El navegador no dejó copiar. Seleccioná el enlace y copialo a mano.":
    "O navegador não deixou copiar. Selecione o link e copie manualmente.",
  "Verlo en Google Calendar": "Ver no Google Agenda",
  "Copiá el enlace y pegalo en": "Copie o link e cole no",
  "Google Calendar, «Desde URL»": "Google Agenda, “Do URL”",
  "Se agrega desde una computadora, no desde la app del celular. Google puede tardar varias horas en mostrar cada cambio.":
    "Isso é feito pelo computador, não pelo app do celular. O Google pode levar várias horas para mostrar cada alteração.",
  "Enlace de suscripción": "Link de assinatura",
  Copiado: "Copiado",
  "Copiar enlace": "Copiar link",
  "Quien tenga el enlace puede ver tus horarios.": "Quem tiver o link pode ver seus horários.",
  "Cambiar enlace": "Trocar link",
  "Creá un enlace de suscripción y pegalo en Google Calendar para ver ahí tus horarios.":
    "Crie um link de assinatura e cole no Google Agenda para ver seus horários lá.",
  "Crear enlace": "Criar link",
  "¿Cambiar el enlace?": "Trocar o link?",
  "El enlace actual deja de funcionar: vas a tener que agregar el nuevo en Google Calendar.":
    "O link atual vai parar de funcionar: você vai precisar adicionar o novo no Google Agenda.",
  "Editar horario": "Editar horário",
  "Horario nuevo": "Novo horário",
  Título: "Título",
  Día: "Dia",
  "Empieza el": "Começa em",
  Desde: "De",
  Hasta: "Até",
  "Si termina antes de la hora de inicio, se toma como del día siguiente.":
    "Se terminar antes da hora de início, vale como do dia seguinte.",
  "Se repite": "Repetição",
  "No se repite": "Não se repete",
  "Todos los días": "Todos os dias",
  "Todas las semanas": "Todas as semanas",
  "Todos los meses": "Todos os meses",
  "Qué días": "Quais dias",
  lunes: "segunda-feira",
  martes: "terça-feira",
  miércoles: "quarta-feira",
  jueves: "quinta-feira",
  viernes: "sexta-feira",
  sábado: "sábado",
  domingo: "domingo",
  "Aplicar a": "Aplicar a",
  "Solo este día": "Só este dia",
  "Todas las repeticiones": "Todas as repetições",
  "Los cambios valen para todas las repeticiones, también las pasadas.":
    "As alterações valem para todas as repetições, inclusive as passadas.",
  "¿Borrar «{0}»?": "Excluir “{0}”?",
  "Se borran todas sus repeticiones, también las pasadas. No se puede deshacer.":
    "Todas as repetições serão excluídas, inclusive as passadas. Não é possível desfazer.",
  "Borrar todas": "Excluir todas",

  // errores: los del front y los de la API, letra por letra
  "No hay conexión con el servidor. Revisá tu internet y probá de nuevo.":
    "Sem conexão com o servidor. Verifique sua internet e tente de novo.",
  "Algo salió mal. Probá de nuevo.": "Algo deu errado. Tente de novo.",
  "Tu sesión terminó. Volvé a entrar.": "Sua sessão terminou. Entre de novo.",
  "Los datos enviados no son válidos.": "Os dados enviados não são válidos.",
  "No pudimos verificar tu cuenta de Google. Probá de nuevo.": "Não conseguimos verificar sua conta do Google. Tente de novo.",
  "Ese email ya está asociado a otra cuenta de Google.": "Esse e-mail já está associado a outra conta do Google.",
  "Esto cambió mientras lo editabas. Recargá la página.": "Isso mudou enquanto você editava. Recarregue a página.",
  "Escribí el nombre del tablero (hasta 100 letras).": "Escreva o nome do quadro (até 100 letras).",
  "El nombre de la columna puede tener hasta 100 letras.": "O nome da coluna pode ter até 100 letras.",
  "La nota puede tener hasta 1000 letras.": "O cartão pode ter até 1000 letras.",
  "El tablero está lleno. Borrá notas o columnas que ya no uses.":
    "O quadro está cheio. Exclua cartões ou colunas que você não usa mais.",
  "El tablero cambió mientras lo editabas. Recargá la página.": "O quadro mudou enquanto você editava. Recarregue a página.",
  "No encontramos ese tablero. Puede que lo hayan borrado.": "Não encontramos esse quadro. Talvez tenha sido excluído.",
  "No encontramos esa columna. Recargá la página.": "Não encontramos essa coluna. Recarregue a página.",
  "No encontramos esa nota. Recargá la página.": "Não encontramos esse cartão. Recarregue a página.",
  "Solo el dueño puede borrar el tablero.": "Só o dono pode excluir o quadro.",
  "Escribí un título (hasta 200 letras).": "Escreva um título (até 200 letras).",
  "El horario tiene que terminar después de empezar y durar hasta 24 horas.":
    "O horário precisa terminar depois de começar e durar até 24 horas.",
  "Elegí si se repite por día, por semana o por mes.": "Escolha se repete por dia, por semana ou por mês.",
  "Elegí qué días de la semana se repite.": "Escolha em quais dias da semana se repete.",
  "El horario tiene que empezar en uno de los días en que se repite.": "O horário precisa começar em um dos dias em que se repete.",
  "No reconocimos tu zona horaria.": "Não reconhecemos seu fuso horário.",
  "Ese día no es válido.": "Esse dia não é válido.",
  "Ese horario ya no se repite. Recargá la página.": "Esse horário não se repete mais. Recarregue a página.",
  "No encontramos ese horario. Recargá la página.": "Não encontramos esse horário. Recarregue a página.",
};

export type Texto = keyof typeof PT;
export type Idioma = "es" | "pt-BR";

const CAMBIO = "idioma-cambiado";

function inicial(): Idioma {
  try {
    const elegido = localStorage.getItem("idioma");
    if (elegido === "es" || elegido === "pt-BR") return elegido;
  } catch {
    // sin localStorage, el del navegador
  }
  return navigator.language.startsWith("pt") ? "pt-BR" : "es";
}
let actual = inicial();

export const idioma = () => actual;

// tr devuelve el texto en el idioma elegido; {0}, {1}… se reemplazan por los valores.
export function tr(texto: Texto, ...valores: (string | number)[]) {
  const t: string = actual === "es" ? texto : (PT[texto] ?? texto);
  return t.replace(/\{(\d)\}/g, (_, i) => String(valores[i]));
}

export function cambiarIdioma(nuevo: Idioma) {
  actual = nuevo;
  try {
    localStorage.setItem("idioma", nuevo);
  } catch {
    // sin localStorage vale hasta recargar
  }
  globalThis.dispatchEvent?.(new Event(CAMBIO));
}

function escuchar(avisar: () => void) {
  window.addEventListener(CAMBIO, avisar);
  return () => window.removeEventListener(CAMBIO, avisar);
}
// Lo usa App: al cambiar se vuelve a dibujar todo, sin perder lo que está abierto.
export const useIdioma = () => useSyncExternalStore(escuchar, idioma);

export const PORTUGUES: Record<string, string> = PT;
