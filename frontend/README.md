# Frontend ARcode

Interfaz de ARcode desarrollada con React + Vite.

## Componentes principales

```
└── 📁frontend
    └── 📁public
        └── 📁img
            ├── Logo ARcode.png
    └── 📁src
        └── 📁assets
            └── 📁CSS
                ├── alertas.css
                ├── auth.css
                ├── dashboard.css
                ├── main.css
                ├── modal.css
            └── 📁img
                ├── delete.svg
                ├── edit.svg
                ├── hide-password.svg
                ├── Logo ARcode.png
                ├── see-password.svg
                ├── select-dark.svg
                ├── select-light.svg
                ├── user-disable.svg
                ├── user-enable.svg
        └── 📁components
            └── 📁ui
                ├── Actions.jsx
                ├── Icon.jsx
                ├── Modal.jsx
                ├── Search.jsx
                ├── Table.jsx
            ├── Auth.jsx
            ├── Clientes.jsx
            ├── Dashboard.jsx
            ├── Inventario.jsx
            ├── Main.jsx
            ├── Pedidos.jsx
            ├── Proveedores.jsx
        └── 📁hooks
            ├── useData.js
        └── 📁services
            ├── alertas.js
            ├── api.js
        └── 📁utils
            ├── formatters.js
        ├── App.jsx
        ├── main.jsx
    ├── index.html
    ├── package-lock.json
    ├── package.json
    ├── README.md
    └── vite.config.js
```

Cada módulo del sistema tiene su propio componente. `Main.jsx` contiene el menú lateral, la sesión y el enrutamiento interno. `Auth.jsx` gestiona inicio de sesión y registro. Los elementos reutilizables de interfaz están separados en `components/ui`.

## Requisitos
- Node.js 20 o superior
- Backend Spring Boot iniciado en http://localhost:8080