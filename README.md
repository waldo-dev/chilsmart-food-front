# 🍕 Pigzas - Sistema de Gestión de Pizzas

Sistema completo de gestión para pizzerías con punto de venta (POS), gestión de productos, eventos, reportes y más.

## 🚀 Características

### Módulos Principales

- **Punto de Venta (POS)**: Sistema rápido y eficiente para registrar ventas
- **Gestión de Productos**: CRUD completo con categorías, precios y modificadores
- **Gestión de Combos**: Creación y administración de combos con productos incluidos
- **Eventos**: Gestión de eventos con asociación de ventas y exportación de datos
- **Ventas**: Historial completo de ventas con filtros avanzados
- **Reportes**: Reportes detallados de ventas, productos y métodos de pago
- **Caja**: Apertura y cierre de caja con control de diferencias
- **Clientes**: Gestión de clientes con historial de compras
- **Usuarios**: Administración de usuarios con roles (Admin/Cajero)

## 🛠️ Tecnologías

- **React 19** con TypeScript
- **Vite** para build y desarrollo
- **React Router** para navegación
- **Axios** para peticiones HTTP
- **date-fns** para manejo de fechas

## 📦 Instalación

1. Instalar dependencias:
```bash
npm install
```

2. Configurar variables de entorno:
Crear un archivo `.env` en la raíz del proyecto:
```
VITE_API_URL=http://localhost:3000/api
```

3. Iniciar servidor de desarrollo:
```bash
npm run dev
```

4. Build para producción:
```bash
npm run build
```

## 🔐 Autenticación

El sistema incluye autenticación con roles:
- **Admin**: Acceso completo a todos los módulos
- **Cajero**: Acceso limitado a POS, Ventas y Caja

## 📋 Funcionalidades del MVP

### Gestión de Productos
- ✅ Crear/editar/eliminar productos
- ✅ Categorías (pizza, bebidas, extras)
- ✅ Precio y estado (activo/inactivo)
- ✅ Modificadores y notas

### Gestión de Combos
- ✅ Crear combos con productos incluidos
- ✅ Precio fijo por combo
- ✅ Gestión de cantidades

### Punto de Venta
- ✅ Agregar productos y combos al carrito
- ✅ Aplicar descuentos (monto o porcentaje)
- ✅ Selección de método de pago
- ✅ Asociación con eventos
- ✅ Notas del pedido

### Eventos
- ✅ Crear y gestionar eventos
- ✅ Asociar ventas a eventos
- ✅ Exportar datos a Excel/CSV

### Reportes
- ✅ Ventas por día
- ✅ Ventas por evento
- ✅ Ventas por producto
- ✅ Métodos de pago
- ✅ Ticket promedio
- ✅ Exportación a Excel

### Caja
- ✅ Apertura de caja
- ✅ Cierre de caja
- ✅ Control de diferencias

### Clientes
- ✅ Registro de clientes
- ✅ Historial de compras

### Usuarios
- ✅ Gestión de usuarios
- ✅ Roles y permisos

## 🔌 API Backend

Este frontend está diseñado para trabajar con un backend REST API. Asegúrate de que el backend esté corriendo y configurado correctamente.

### Endpoints esperados:

- `POST /api/auth/login` - Autenticación
- `GET /api/products` - Listar productos
- `POST /api/products` - Crear producto
- `PUT /api/products/:id` - Actualizar producto
- `DELETE /api/products/:id` - Eliminar producto
- `GET /api/combos` - Listar combos
- `POST /api/combos` - Crear combo
- `GET /api/sales` - Listar ventas
- `POST /api/sales` - Crear venta
- `GET /api/events` - Listar eventos
- `POST /api/events` - Crear evento
- `GET /api/cash-register/current` - Caja actual
- `POST /api/cash-register/open` - Abrir caja
- `POST /api/cash-register/close` - Cerrar caja
- `GET /api/reports` - Generar reportes
- Y más...

## 📁 Estructura del Proyecto

```
src/
├── components/       # Componentes reutilizables
│   └── Layout/      # Layout principal
├── contexts/        # Contextos de React (Auth, etc.)
├── pages/           # Páginas principales
├── services/        # Servicios API
├── types/           # Tipos TypeScript
└── config/          # Configuración
```

## 🎨 Estilos

El proyecto utiliza CSS modules y estilos globales. Los estilos están organizados por componente.

## 📝 Notas

- El sistema está diseñado para ser responsive
- Incluye manejo de errores y validaciones
- Soporta exportación de datos a Excel/CSV
- Sistema de autenticación con tokens JWT

## 🤝 Contribuir

Este es un proyecto MVP. Para contribuir, asegúrate de seguir las mejores prácticas de React y TypeScript.

## 📄 Licencia

Proyecto privado para Pigzas.
