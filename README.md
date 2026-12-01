# ARcode Inventario

Sistema de inventario con interfaz **React + Vite** y backend **Java Spring Boot + MySQL**. El backend conserva los controladores, entidades, repositorios, autenticación por sesión y operaciones de inventario existentes; React consume la API REST.

## Requisitos
- Java 26 (según `backend/pom.xml`)
- MySQL en ejecución y base de datos `arcode`
- Node.js 20 o superior y npm

## Ejecutar para pruebas
1. Configura MySQL y revisa las credenciales de `backend/src/main/resources/application.properties`.
2. En una terminal inicia Spring Boot:
   ```powershell
   cd backend
   .\mvnw.cmd spring-boot:run
   ```
3. En otra terminal inicia React:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
4. Abre http://localhost:5173.

Vite envía las rutas `/api` al backend en el puerto 8080, por lo que las peticiones de autenticación conservan la cookie de sesión.

Para compilar el frontend: `cd frontend && npm run build`.
