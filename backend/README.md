# Backend ARcode

API REST con Spring Boot, Spring Data JPA, validación y MySQL.

## Configuración
La configuración de conexión está en `src/main/resources/application.properties`. Por defecto utiliza:
- Host: localhost:3306
- Base de datos: arcode
- Usuario: root
- Contraseña: vacía

Ajusta esos valores a tu instalación local de MySQL. No uses credenciales reales en repositorios públicos.

## Iniciar en Windows
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

El servidor queda disponible en http://localhost:8080. El frontend React utiliza las rutas `/api/clientes`, `/api/productos`, `/api/pedidos`, `/api/proveedores` y `/api/bodegas`.
