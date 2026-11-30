# ARcode Inventario

Sistema de inventario con backend Java / Spring Boot, MySQL e interfaz React.

## Tecnologías

- Backend: Java 26, Spring Boot, Spring Data JPA y MySQL.
- Frontend: React 19 y Vite.
- Estilos e imágenes: se conservan las hojas CSS y recursos visuales originales.
- Sesión: se mantiene la autenticación basada en sesión HTTP de Spring.

## Ejecución en desarrollo

Requisitos: JDK 26, Maven (o usar el wrapper incluido) y MySQL. Para ejecutar Vite por separado también necesitas Node.js 22.12 o superior y npm.

1. Configura la conexión a MySQL en `src/main/resources/application.properties`.
2. Inicia Spring Boot desde la raíz:

   ```bash
   ./mvnw spring-boot:run
   ```

   En Windows PowerShell:

   ```powershell
   .\mvnw.cmd spring-boot:run
   ```

3. Para trabajar con recarga rápida del frontend, abre otra terminal:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. Abre `http://localhost:5173`. Vite envía las solicitudes de API a Spring Boot en `http://localhost:8080`.

## Compilación integrada

El plugin de Maven descarga Node.js y npm en el directorio `target`, instala las dependencias del frontend y ejecuta Vite automáticamente en la fase `generate-resources`.

```bash
./mvnw clean package
```

El frontend compilado queda dentro de `src/main/resources/static/app` durante el proceso de empaquetado y Spring Boot lo sirve desde las rutas de la aplicación.

Para ejecutar el JAR generado:

```bash
java -jar target/arcode-0.0.1-SNAPSHOT.jar
```

## Módulos React

- Inicio de sesión y registro.
- Dashboard con indicadores, barras comparativas, pedidos recientes y alertas de stock.
- Inventario: consulta, búsqueda, creación, edición y eliminación de productos.
- Pedidos: consulta, búsqueda, creación, edición, eliminación y cancelación desde el dashboard.
- Clientes: consulta, búsqueda, edición y activación / suspensión.
- Proveedores: consulta, búsqueda, creación, edición y activación / suspensión.

## Notas

- Las rutas REST existentes se mantienen bajo `/api`.
- La sesión y las comprobaciones de usuario activo permanecen en Spring Boot.
- Los archivos CSS e imágenes originales se sirven desde `src/main/resources/static/CSS` e `img`.
