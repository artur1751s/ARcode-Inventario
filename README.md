# ☕ ARcode Inventario

### Sistema de gestión y control de inventario

ARcode es una plataforma diseñada para facilitar la administración de inventarios en empresas dedicadas al procesamiento y distribución de café. Su objetivo es ofrecer una herramienta que permita organizar la información del negocio, controlar los productos disponibles y realizar un seguimiento de las operaciones relacionadas con clientes, pedidos, bodegas y proveedores.

---

## 📊 Panel principal

Al ingresar a ARcode, los usuarios pueden consultar un resumen general del estado del negocio, con información importante para conocer cómo se encuentra la operación.

Entre los datos disponibles se encuentran:

- Valor total del inventario.
- Cantidad de unidades disponibles.
- Pedidos pendientes.
- Productos con existencias bajas.
- Información general de los registros del sistema.

## 📦 Gestión de inventario

Permite mantener organizado y actualizado el registro de los productos que maneja la empresa.

Entre sus funciones se encuentran:

- Registrar nuevos productos.
- Consultar los productos disponibles.
- Modificar la información de los productos.
- Eliminar productos registrados.
- Consultar precios, categorías, descripciones y cantidades.
- Identificar la bodega donde se encuentra asociado cada producto.
- Llevar un control de las existencias disponibles.

## 🏬 Gestión de bodegas

Facilita la organización de los espacios destinados al almacenamiento de productos.

Desde esta sección es posible:

- Consultar las bodegas registradas.
- Registrar nuevas bodegas.
- Actualizar sus nombres y ubicaciones.
- Identificar los productos asociados a cada bodega.

## 🛒 Gestión de pedidos

Permite organizar y realizar seguimiento a los pedidos registrados en el sistema, facilitando la consulta de su información y estado.

Sus principales funciones son:

- Registrar nuevos pedidos.
- Consultar los pedidos existentes.
- Revisar la información de cada pedido.
- Actualizar los datos de los pedidos.
- Modificar sus estados para realizar seguimiento al proceso.
- Consultar los clientes relacionados con cada pedido.

Los pedidos pueden encontrarse en diferentes estados, como pendientes, en proceso, entregados o cancelados.

## 👥 Gestión de clientes

Permite administrar la información de las personas registradas como clientes de la empresa.

Sus funcionalidades incluyen:

- Registrar nuevos clientes.
- Consultar la información de los clientes.
- Actualizar sus datos personales y de contacto.
- Consultar el estado de sus cuentas.
- Habilitar o suspender cuentas cuando sea necesario.

## 🚚 Gestión de proveedores

Facilita la organización de la información de las personas o empresas encargadas de suministrar productos y recursos al negocio.

Desde esta sección se puede:

- Registrar nuevos proveedores.
- Consultar sus datos.
- Actualizar su información.
- Revisar su estado.
- Habilitar o suspender proveedores.

## 🔐 Acceso de usuarios

ARcode dispone de un sistema de acceso mediante credenciales, que permite a cada usuario ingresar a la plataforma de acuerdo con su cuenta y los permisos correspondientes.

---

## ✨ Beneficios de ARcode

La utilización de ARcode permite mejorar la organización de las actividades relacionadas con el inventario y la administración del negocio.

Entre sus principales beneficios se encuentran:

- **Organización de la información:** reúne los registros del negocio en una misma plataforma.
- **Control de existencias:** facilita la consulta de las cantidades disponibles de cada producto.
- **Seguimiento de pedidos:** permite conocer el estado de los pedidos registrados.
- **Administración sencilla:** facilita la gestión de clientes, proveedores y bodegas.
- **Información actualizada:** permite mantener los registros del negocio al día.
- **Control de acceso:** organiza las funcionalidades disponibles según el perfil de cada usuario.

---

## 🎯 Propósito de ARcode

ARcode busca facilitar las actividades diarias de una empresa dedicada al procesamiento y distribución de café, proporcionando una herramienta que permita gestionar la información de manera organizada, consultar los datos con mayor facilidad y mantener un mejor control de los recursos disponibles.

Su propósito es contribuir a una administración más eficiente, reduciendo las dificultades del manejo manual de la información y ofreciendo una experiencia sencilla y práctica para los usuarios de la empresa.

---

## Componentes principales

```
└── 📁ARcode-Inventario
    └── 📁backend
        └── 📁.mvn
            └── 📁wrapper
                ├── maven-wrapper.properties
        └── 📁src
            └── 📁main
                └── 📁java
                    └── 📁com
                        └── 📁arcode
                            └── 📁arcode
                                └── 📁controller
                                    ├── BodegasController.java
                                    ├── ClientesController.java
                                    ├── PedidosController.java
                                    ├── ProductosController.java
                                    ├── ProveedoresController.java
                                └── 📁DTO
                                    ├── LoginDTO.java
                                └── 📁model
                                    ├── Bodegas.java
                                    ├── Clientes.java
                                    ├── Pedidos.java
                                    ├── Productos.java
                                    ├── Proveedores.java
                                └── 📁repository
                                    ├── BodegasRepository.java
                                    ├── ClientesRepository.java
                                    ├── PedidosRepository.java
                                    ├── ProductosRepository.java
                                    ├── ProveedoresRepository.java
                                └── 📁security
                                    ├── AuthInterceptor.java
                                    ├── Contrasenas.java
                                    ├── WebConfig.java
                                ├── ArcodeApplication.java
                └── 📁resources
                    ├── application.properties
            └── 📁test
                └── 📁java
                    └── 📁com
                        └── 📁arcode
                            └── 📁arcode
                                ├── ArcodeApplicationTests.java
        └── 📁target
            └── 📁classes
                └── 📁com
                    └── 📁arcode
                        └── 📁arcode
                            └── 📁controller
                                ├── BodegasController.class
                                ├── ClientesController.class
                                ├── PedidosController.class
                                ├── ProductosController.class
                                ├── ProveedoresController.class
                            └── 📁DTO
                                ├── LoginDTO.class
                            └── 📁model
                                ├── Bodegas.class
                                ├── Bodegas$BodegasBuilder.class
                                ├── Clientes.class
                                ├── Clientes$ClientesBuilder.class
                                ├── Pedidos.class
                                ├── Pedidos$PedidosBuilder.class
                                ├── Productos.class
                                ├── Productos$ProductosBuilder.class
                                ├── Proveedores.class
                                ├── Proveedores$ProveedoresBuilder.class
                            └── 📁repository
                                ├── BodegasRepository.class
                                ├── ClientesRepository.class
                                ├── PedidosRepository.class
                                ├── ProductosRepository.class
                                ├── ProveedoresRepository.class
                            └── 📁security
                                ├── AuthInterceptor.class
                                ├── Contrasenas.class
                                ├── WebConfig.class
                            ├── ArcodeApplication.class
                ├── application.properties
            └── 📁generated-sources
                └── 📁annotations
            └── 📁generated-test-sources
                └── 📁test-annotations
            └── 📁maven-status
                └── 📁maven-compiler-plugin
                    └── 📁compile
                        └── 📁default-compile
                            ├── createdFiles.lst
                            ├── inputFiles.lst
                    └── 📁testCompile
                        └── 📁default-testCompile
                            ├── createdFiles.lst
                            ├── inputFiles.lst
            └── 📁test-classes
                └── 📁com
                    └── 📁arcode
                        └── 📁arcode
                            ├── ArcodeApplicationTests.class
        ├── mvnw
        ├── mvnw.cmd
        ├── pom.xml
        ├── README.md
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
        ├── vite.config.js
    ├── .gitattributes
    ├── .gitignore
    └── README.md
```

**ARcode Inventario**  
*Una forma más organizada de gestionar y controlar tu inventario.* ☕