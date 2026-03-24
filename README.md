# mini-api (PIT Transporte)

Aplicacion web para registrar inspecciones en PIT desde navegador de celular.

## Funcionalidades

- Formulario de inspeccion con:
  - ID de unidad
  - Cliente
  - Operador
  - Litros de aceite, refrigerante e hidraulico
  - Checkbox de ajuste de balatas
  - Checkbox de ajuste de focos
- Registro en base de datos SQLite local.
- Grafica de linea: unidades atendidas por dia (`dd-mmm`).
- Grafica de barras apiladas: consumibles + ajustes por dia.

## Estructura

- `server.js`: API y servidor web.
- `db.js`: inicializacion de SQLite y tabla `inspections`.
- `public/index.html`: interfaz.
- `public/app.js`: logica del formulario y graficas.
- `public/styles.css`: estilos responsivos para movil.

## Desarrollo local

1. Instalar dependencias:

```bash
npm install
```

2. Iniciar servidor:

```bash
npm start
```

3. Abrir:

```text
http://localhost:3000
```

## Endpoints

- `GET /api/health`
- `POST /api/inspections`
- `GET /api/inspections`
- `GET /api/charts/units`
- `GET /api/charts/consumables`

## Git (paso a paso)

```bash
git init
git add .
git commit -m "feat: crear app PIT con formulario, API y graficas"
```

## Subir a GitHub (paso a paso)

1. Crea un repositorio nuevo en GitHub (sin README).
2. Ejecuta en terminal:

```bash
git remote add origin https://github.com/TU_USUARIO/mini-api.git
git branch -M main
git push -u origin main
```

## Deploy en Render (Web Service)

1. En Render, elige **New + > Web Service**.
2. Conecta tu repo `mini-api`.
3. Configura:
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Crear servicio.

Render te dara una URL publica para abrirla desde celular.

## Nota de base de datos

Actualmente usa SQLite en `data/mini-api.db`. Para reporteo y graficado externo, despues te puedo ayudar a migrar a PostgreSQL (ideal para produccion en Render y BI).
