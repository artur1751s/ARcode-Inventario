# Reporte de aseguramiento de la calidad (QA) · ARcode Inventario

Versión evaluada: **v1.0.0** · Autor: Arturo (artur1751s) · Programa: ADSO, SENA

> Las secciones marcadas con **☐ COMPLETAR** dependen de ejecutar las pruebas en tu equipo
> (MySQL, Maven y Postman). Rellénalas con tus resultados reales y adjunta las capturas.

## 1. Alcance y estrategia

| Nivel | Qué se prueba | Herramienta |
|---|---|---|
| Unitarias del frontend | Cliente HTTP, sesión, alertas, `useData`, `AuthContext` | Vitest + Testing Library |
| Unitarias del backend | Controladores, interceptor de autenticación, cifrado de contraseñas | JUnit 5 + Mockito |
| Contexto de Spring | La aplicación arranca con su configuración | `@SpringBootTest` (H2 en memoria) |
| API REST (caja negra) | Endpoints reales con MySQL, sesión por cookie y CRUD | Postman (40 peticiones, 66 verificaciones) |
| Despliegue | Construcción y ejecución con contenedores | Docker Compose |

Entorno: Java 26, Spring Boot 4.1, MySQL 8.4, Node 22, React 19.

## 2. Casos de prueba

### 2.1 Frontend (ejecutados: 29 de 29 aprobados)

| ID | Caso | Resultado esperado | Resultado |
|---|---|---|---|
| FE-01 | `money` da formato en pesos y trata vacíos como 0 | `$1.500`, `$0` | Aprobado |
| FE-02 | `getErrorMessage` usa mensaje por defecto | Texto genérico | Aprobado |
| FE-03 | Sin sesión previa, un 401 no genera aviso | No hay aviso | Aprobado |
| FE-04 | 401 con sesión activa deja aviso en el login | Aviso visible | Aprobado |
| FE-05 | El aviso se mantiene hasta aceptarlo | Persiste al recargar | Aprobado |
| FE-06 | Cerrar sesión a propósito no genera aviso | No hay aviso | Aprobado |
| FE-07 | GET/POST/PUT/DELETE usan método, cuerpo y cookies correctos | Peticiones bien formadas | Aprobado |
| FE-08 | Error HTTP lanza el mensaje del servidor | Mensaje mostrado | Aprobado |
| FE-09 | Sin conexión se informa al usuario | Mensaje claro | Aprobado |
| FE-10 | 401 en login no redirige (contraseña incorrecta) | Sin redirección | Aprobado |
| FE-11 | Alertas muestran título/tipo y no interpretan HTML | Sin inyección | Aprobado |
| FE-12 | La confirmación devuelve `true` solo si se acepta | true / false | Aprobado |
| FE-13 | `useData` carga, maneja listas inválidas, errores y recarga | Estados correctos | Aprobado |
| FE-14 | `AuthContext`: iniciar sesión, cerrar sesión, error de login, uso fuera del proveedor | Estado global correcto | Aprobado |

### 2.2 Backend (JUnit 5 + Mockito) — ☐ COMPLETAR con la salida de `mvn test`

| ID | Caso | Resultado esperado | Resultado |
|---|---|---|---|
| BE-01 | Contraseña cifrada con PBKDF2 y sal distinta en cada cifrado | No queda en texto plano | ☐ |
| BE-02 | Contraseña correcta/incorrecta; migración de contraseñas antiguas | coincide / no coincide | ☐ |
| BE-03 | Login con correo no registrado | 401 | ☐ |
| BE-04 | Login con contraseña incorrecta | 401 | ☐ |
| BE-05 | Login de usuario suspendido | 403 | ☐ |
| BE-06 | Login correcto guarda el usuario en la sesión | 200 + sesión | ☐ |
| BE-07 | Registro con contraseña corta o sin correo | 400 | ☐ |
| BE-08 | Registro con correo o documento repetido | 409 | ☐ |
| BE-09 | Registro correcto: contraseña cifrada y estado ACTIVO | 201 | ☐ |
| BE-10 | `me` sin sesión / con sesión / usuario eliminado | 401 / 200 / 401 | ☐ |
| BE-11 | Logout invalida la sesión | 204 | ☐ |
| BE-12 | No se puede suspender la propia cuenta | 409 | ☐ |
| BE-13 | CRUD de Productos, Pedidos y Proveedores | Operaciones correctas | ☐ |
| BE-14 | Interceptor: sesión activa pasa; sin sesión 401 (API) o redirige (páginas) | Acceso protegido | ☐ |
| BE-15 | Interceptor: usuario suspendido o eliminado pierde la sesión | 401 | ☐ |
| BE-16 | Interceptor: petición previa CORS (OPTIONS) pasa | Permitida | ☐ |
| BE-17 | El contexto de Spring arranca con el perfil `test` | Sin errores | ☐ |
| BE-18 | Bodegas: crear (recorta espacios), consultar y actualizar | Operaciones correctas | ☐ |
| BE-19 | Bodegas: crear o actualizar sin nombre o ubicación | 400 | ☐ |
| BE-20 | Bodegas: actualizar inexistente | 404 | ☐ |
| BE-21 | Bodegas: eliminar sin productos / con productos asignados | 204 / 409 | ☐ |

### 2.3 API REST con Postman — ☐ COMPLETAR con el resultado del Collection Runner

Colección: `docs/qa/postman/ARcode-API.postman_collection.json` (40 peticiones, 66 verificaciones).

| Carpeta | Casos | Resultado |
|---|---|---|
| 1. Autenticación | Registro (201/400/409), login (200/401), acceso sin sesión (401), `me` | ☐ |
| 2. Bodegas | Crear (200/400), consultar, consultar por id, actualizar (200/404) | ☐ |
| 3. Productos | Crear, consultar, consultar por id, actualizar, eliminar; la bodega con productos no se elimina (409) | ☐ |
| 3b. Bodegas (eliminar) | Eliminar bodega sin productos (204) y comprobar que ya no existe | ☐ |
| 4. Proveedores | Crear, consultar, consultar por id, actualizar, eliminar | ☐ |
| 5. Pedidos | Crear, consultar, consultar por id, actualizar, eliminar | ☐ |
| 6. Clientes | Consultar sin exponer contraseñas, actualizar, no suspender la propia cuenta | ☐ |
| 7. Cierre de sesión | Logout (204), acceso posterior (401) | ☐ |

Verificado: la colección se ejecutó con Newman contra un servidor simulado (40/40 peticiones y 66/66 verificaciones).
**Falta ejecutarla contra tu backend con MySQL** y adjuntar la captura del Runner.

## 3. Cobertura

### 3.1 Frontend (medida: `npm run coverage`, carpeta `frontend/coverage/`)

| Sentencias | Ramas | Funciones | Líneas |
|---|---|---|---|
| 98.2 % | 87.87 % | 100 % | 98.2 % |

Alcance medido: `services`, `utils`, `context` y `hooks`. Los componentes de pantalla no se miden.

### 3.2 Backend — ☐ COMPLETAR

Ejecuta `mvn test` en `backend/` y abre `backend/target/site/jacoco/index.html`.

| Instrucciones | Ramas | Líneas | Clases |
|---|---|---|---|
| ☐ % | ☐ % | ☐ % | ☐ % |

## 4. Defectos encontrados

| ID | Descripción | Estado |
|---|---|---|
| D-01 | La petición previa CORS (OPTIONS) recibía 401 del interceptor | Corregido |
| D-02 | El aviso de sesión cerrada desaparecía al recargar | Corregido |
| D-03 | Obtener un registro inexistente responde 200 con cuerpo vacío en lugar de 404 | Abierto (mejora futura) |

## 5. Cómo reproducir

```
# Frontend
cd frontend && npm install && npm run coverage

# Backend (no necesita MySQL: usa H2 en memoria)
cd backend && mvn test

# Despliegue completo con Docker
copy .env.example .env      # cambia DB_PASSWORD
docker compose up --build   # app en http://localhost:3000
```

## 6. Despliegue con Docker

- `backend/Dockerfile`: compila con Maven y ejecuta el JAR en una imagen JRE.
- `frontend/Dockerfile`: compila con Vite y sirve con Nginx; Nginx reenvía `/api` al backend.
- `docker-compose.yml`: MySQL 8.4 con volumen, backend y frontend.

## 7. Release v1

```
git tag -a v1.0.0 -m "Release v1: versión estable de ARcode Inventario"
git push origin v1.0.0
```
Luego en GitHub: *Releases → Draft a new release → elegir el tag v1.0.0 → Publish release*.
