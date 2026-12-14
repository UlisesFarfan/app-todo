# Pizarra

Tableros de tareas: columnas, fichas y arrastrar hasta Hecho. [Demo](https://todoappbyulises.vercel.app/)

React 19 + React Router, Tailwind 4, dnd-kit (mouse, toque y teclado) y entrada con Google
(`@react-oauth/google`). La API es [`api-todo`](../api-todo) (Go en AWS Lambda + DynamoDB).

## Levantarlo en local

```sh
cp .env.example .env.local   # la primera vez: client ID de Google y URL de la API
npm install
npm run dev                  # http://localhost:5173
```

En Google Cloud, el ID de cliente OAuth tiene que tener `http://localhost:5173` y el dominio de
Vercel en "Orígenes autorizados de JavaScript". La API usa el mismo client ID (`GOOGLE_CLIENT_ID`).

## Calendario

`/calendario` muestra y edita el calendario principal de Google del usuario, directo desde el
navegador (`src/calendario/google.ts`): los horarios no se guardan en la API. El permiso dura una
hora y queda en `sessionStorage`; al vencer hay que volver a conectar.

En el mismo proyecto de Google Cloud, la primera vez:

1. Habilitar **Google Calendar API** (APIs y servicios > Biblioteca).
2. Agregar el permiso `https://www.googleapis.com/auth/calendar.events.owned` en la pantalla de
   consentimiento (Acceso a los datos). Con la app "En prueba" solo entran los usuarios de prueba.

## Tests y build

```sh
npm test        # mover fichas (src/tablero) y las fechas del calendario (src/calendario)
npm run build   # tipos + build de producción en dist/
```

## Publicar

Vercel despliega solo. Variables: `VITE_CLIENT_ID` y `VITE_API_ENDPOINT` (la URL que muestra
`make deploy` en `api-todo`, sin barra final).
