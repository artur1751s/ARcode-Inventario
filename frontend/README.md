# Frontend ARcode

Interfaz de ARcode desarrollada con React + Vite. Mantiene los estilos, imágenes, iconos, textos y tipografía del diseño original.

## Componentes principales

```text
src/
├── assets/
│   ├── CSS/
│   └── img/
├── components/
│   ├── ui/
│   │   ├── Actions.jsx
│   │   ├── Icon.jsx
│   │   ├── Modal.jsx
│   │   ├── Search.jsx
│   │   └── Table.jsx
│   ├── Auth.jsx
│   ├── Main.jsx
│   ├── Dashboard.jsx
│   ├── Inventario.jsx
│   ├── Clientes.jsx
│   ├── Pedidos.jsx
│   └── Proveedores.jsx
├── hooks/
├── services/
├── utils/
├── App.jsx
└── main.jsx
```

Cada módulo del sistema tiene su propio componente. `Main.jsx` contiene el menú lateral, la sesión y el enrutamiento interno. `Auth.jsx` gestiona inicio de sesión y registro. Los elementos reutilizables de interfaz están separados en `components/ui`.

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

Vite redirige las peticiones `/api`, `/clientes` y `/main` al backend en el puerto 8080.

## Compilar
```bash
npm run build
npm run preview
```
Configura MySQL y ejecuta el backend desde `backend` con `./mvnw spring-boot:run` (Windows: `mvnw.cmd spring-boot:run`).
