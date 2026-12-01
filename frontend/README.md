# Frontend ARcode

Interfaz de ARcode desarrollada con React + Vite. Mantiene los estilos, imágenes, iconos, textos y tipografía del diseño original.

## Organización del código

```text
src/
├── assets/
│   ├── CSS/
│   └── img/
├── components/
│   └── ui/          # Iconos, tablas, modales, búsqueda y acciones
├── hooks/           # Hooks reutilizables, como useData
├── layout/          # Estructura general, menú lateral y navegación privada
├── pages/           # Login, registro, dashboard y módulos del sistema
├── services/        # Comunicación con la API y alertas
├── utils/           # Formateadores y funciones auxiliares
├── App.jsx          # Enrutamiento principal y selección de vistas
└── main.jsx         # Montaje de React y carga de estilos globales
```

Cada página tiene su propio archivo y los elementos compartidos se encuentran en `components/ui`. La lógica de consulta de datos se centraliza en `hooks`, mientras que las peticiones al backend permanecen en `services/api.js`.

## Requisitos
- Node.js 20 o superior
- Backend Spring Boot iniciado en http://localhost:8080

## Instalación
```bash
cd frontend
npm install
npm run dev
```

Abre http://localhost:5173.

Vite redirige las peticiones `/api`, `/clientes` y `/main` al backend en el puerto 8080. Así se mantiene la sesión HTTP de Spring sin configurar CORS para desarrollo.

## Compilar
```bash
npm run build
npm run preview
```

Configura primero MySQL y ejecuta el backend desde la carpeta `backend` con `./mvnw spring-boot:run` (Windows: `mvnw.cmd spring-boot:run`).
