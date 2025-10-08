# Estructura de Google Sheets para Sistema de Cotizaciones

## Pestaña 1: "Cotizaciones_Master"
Esta pestaña almacenará todas las cotizaciones principales.

### Columnas:
1. **ID_Cotizacion** - Identificador único (auto-generado)
2. **Fecha_Creacion** - Fecha y hora de creación
3. **Titulo** - Título de la cotización
4. **Pieza** - Nombre de la pieza
5. **Variantes** - Variantes de la pieza (Ej: Original, Premium)
6. **Marca** - Marca del dispositivo
7. **Modelo** - Modelo del dispositivo
8. **Cotizado_Por** - Nombre del usuario que cotiza
9. **Precio_MXN** - Precio en pesos mexicanos
10. **Dias_Entrega** - Días estimados de entrega
11. **Vigencia** - Vigencia de la cotización
12. **Comentarios** - Comentarios adicionales
13. **Notas** - Notas importantes
14. **Estado** - Estado (Activa, Enviada, Cerrada, etc.)
15. **Cliente** - Información del cliente (futuro)
16. **Total_Soportes** - Número de cotizaciones de soporte
17. **Fecha_Modificacion** - Última modificación

## Pestaña 2: "Cotizaciones_Soporte"
Esta pestaña almacenará las referencias de soporte de cada cotización.

### Columnas:
1. **ID_Soporte** - Identificador único del soporte
2. **ID_Cotizacion_Master** - Referencia a la cotización principal
3. **Plataforma** - Plataforma de e-commerce (Amazon, MercadoLibre, etc.)
4. **Producto** - Nombre del producto
5. **Precio_MXN** - Precio del producto de soporte
6. **Tiempo_Entrega** - Tiempo de entrega en días
7. **Calificacion** - Calificación del vendedor
8. **URL** - URL del producto (si aplica)
9. **Fecha_Agregado** - Cuándo se agregó este soporte
10. **Activo** - Si está activo o fue eliminado

## Pestaña 3: "Busquedas_Realizadas"
Esta pestaña almacenará el historial de búsquedas para análisis.

### Columnas:
1. **ID_Busqueda** - Identificador único
2. **Fecha_Busqueda** - Fecha y hora de la búsqueda
3. **Marca** - Marca buscada
4. **Modelo** - Modelo buscado
5. **Pieza** - Pieza buscada
6. **Resultados_Encontrados** - Número de resultados
7. **Precio_Promedio** - Precio promedio encontrado
8. **Tiempo_Promedio** - Tiempo promedio de entrega
9. **Usuario** - Usuario que realizó la búsqueda
10. **Session_ID** - ID de sesión para tracking

## Pestaña 4: "Configuracion"
Esta pestaña almacenará configuraciones del sistema.

### Columnas:
1. **Parametro** - Nombre del parámetro
2. **Valor** - Valor del parámetro
3. **Descripcion** - Descripción del parámetro
4. **Fecha_Modificacion** - Última modificación

### Parámetros sugeridos:
- USUARIO_DEFECTO
- VIGENCIA_DEFECTO
- DIAS_ENTREGA_DEFECTO
- PRECIO_MINIMO_ALERTA
- EMAIL_NOTIFICACIONES
- WHATSAPP_NUMERO

## API Endpoints Necesarios en backend/routes/api.js:

### 1. POST /api/cotizaciones
- Crear nueva cotización en Google Sheets
- Incluir cotizaciones de soporte

### 2. GET /api/cotizaciones
- Obtener todas las cotizaciones
- Filtros por fecha, estado, usuario

### 3. PUT /api/cotizaciones/:id
- Actualizar cotización existente

### 4. DELETE /api/cotizaciones/:id
- Eliminar/desactivar cotización

### 5. POST /api/busquedas
- Registrar búsqueda realizada para análisis

### 6. GET /api/configuracion
- Obtener configuraciones del sistema

## Credenciales Google Sheets:
- Usar el mismo archivo `credentials.json` existente
- Agregar el ID de la nueva hoja de cálculo en variables de entorno
- Configurar permisos de escritura para la cuenta de servicio

## Próximos pasos:
1. Crear la hoja de Google Sheets con estas pestañas
2. Configurar permisos para la cuenta de servicio
3. Implementar endpoints en backend/routes/api.js
4. Conectar el frontend con la API
5. Agregar validaciones y manejo de errores
