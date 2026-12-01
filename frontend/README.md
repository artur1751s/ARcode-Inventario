# Frontend ARcode

Interfaz migrada a React + Vite. Conserva los CSS, imágenes, iconos, textos y tipografía originales.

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
