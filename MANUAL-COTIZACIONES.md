# 📋 Sistema de Cotizaciones - Hospital del Móvil

## 🎯 **Funcionalidades Implementadas**

### ✅ **Sistema Completo Integrado con Google Sheets**

El sistema de cotizaciones ahora está completamente funcional y conectado con Google Sheets para almacenar y gestionar todas las cotizaciones de manera profesional.

---

## 🔧 **Cómo Usar el Sistema**

### **1. Realizar una Búsqueda**
1. Ingresa el ID de cotización (ej: COT-001)
2. Presiona el botón **Analizar** (icono con gráfica)
3. El sistema mostrará los resultados y automáticamente abrirá la sección de cotizaciones

### **2. Crear una Cotización**
Una vez que aparezca la sección de cotizaciones:

1. **Se crea automáticamente** un formulario con:
   - Header de Hospital del Móvil con fecha actual
   - Datos pre-llenados de la búsqueda (pieza, marca, modelo)

2. **Completa los campos obligatorios:**
   - ✅ **Título**: Descripción de la cotización
   - ✅ **Precio**: Precio en MXN
   - 📅 **Días de Entrega**: Tiempo estimado
   - 👤 **Cotizado por**: Tu nombre (se auto-llena si está configurado)

3. **Campos opcionales:**
   - **Variantes**: Diferentes versiones del producto
   - **Vigencia**: Tiempo de validez de la cotización
   - **Comentarios**: Información adicional
   - **Notas**: Condiciones especiales

### **3. Agregar Soporte (Opcional)**
1. Presiona **"Agregar Soporte"**
2. Selecciona las cotizaciones de la tabla que quieres incluir como referencia
3. Confirma la selección

### **4. Guardar en Google Sheets**
1. Presiona el botón de **"Guardar"** (💾)
2. El sistema validará los datos y los guardará automáticamente
3. Recibirás un ID único de cotización

### **5. Exportar Cotización**
Cada cotización puede exportarse por separado:
- 📄 **PDF**: Para envío profesional
- 🌐 **HTML**: Para web
- 📸 **JPG**: Para imagen
- 📤 **Compartir**: Compartir por redes sociales

### **6. Múltiples Cotizaciones**
- Presiona el botón **"+" Nueva Cotización** para crear cotizaciones adicionales
- Cada una se guarda independientemente
- Puedes eliminar cotizaciones individuales (excepto la primera)

---

## 📊 **Google Sheets - Estructura Creada**

El sistema ha creado automáticamente **4 pestañas** en tu Google Sheets:

### **📋 Cotizaciones_Master**
Almacena todas las cotizaciones principales con:
- ID único, fecha, título, detalles del producto
- Precio, tiempo de entrega, usuario
- Estado, comentarios, notas

### **🔗 Cotizaciones_Soporte** 
Almacena las referencias de soporte para cada cotización:
- Productos de MercadoLibre, Amazon, etc.
- Precios y tiempos de referencia

### **🔍 Busquedas_Realizadas**
Historial de todas las búsquedas para análisis:
- Qué se buscó, cuándo, resultados encontrados
- Estadísticas de precios y tiempos

### **⚙️ Configuracion**
Parámetros del sistema que puedes modificar:
- Usuario por defecto
- Vigencia estándar
- Días de entrega por defecto

---

## 📱 **Funciones de Contacto**

### **WhatsApp Fijo (Esquina Superior Derecha)**
- Botón flotante siempre visible
- Clic directo para abrir WhatsApp: +52 55 5578 8393

### **Footer Interactivo**
Cada cotización incluye footer con enlaces funcionales:
- 📞 **Teléfono**: +52 (55) 5207-7189
- 💬 **WhatsApp**: +52 55 5578 8393  
- ✉️ **Email**: zonarosa@hospitaldelmovil.com.mx
- 📍 **Dirección**: Florencia 70 Local "F", Zona Rosa

---

## 🎨 **Características Visuales**

### **Diseño Profesional**
- Headers con gradiente azul corporativo
- Formularios responsivos para móvil y desktop
- Efectos hover en todos los botones
- Iconos profesionales para cada función

### **Información Automática**
- Fecha actual en cada cotización
- Auto-llenado de datos desde la búsqueda
- Numeración automática de cotizaciones
- Estado de guardado visual (✅)

---

## 🔐 **Seguridad y Respaldo**

### **Google Sheets como Base de Datos**
- ✅ Todas las cotizaciones se guardan automáticamente
- ✅ Acceso desde cualquier dispositivo
- ✅ Historial completo de cambios
- ✅ Respaldo automático de Google

### **Validaciones**
- Campos obligatorios verificados antes de guardar
- IDs únicos generados automáticamente
- Manejo de errores con mensajes claros

---

## 📈 **Análisis y Reportes**

El sistema automáticamente registra:
- **Búsquedas realizadas** para análisis de demanda
- **Precios promedio** por producto
- **Tiempos de entrega** más comunes
- **Productos más cotizados**

---

## 🆘 **Resolución de Problemas**

### **Si no aparece la sección de cotizaciones:**
1. Asegúrate de hacer una búsqueda válida primero
2. Presiona el botón "Analizar"
3. Espera a que aparezcan los resultados

### **Si no se puede guardar:**
1. Verifica que hayas completado título, pieza y precio
2. Revisa la conexión a internet
3. Intenta nuevamente en unos segundos

### **Para ver las cotizaciones guardadas:**
1. Abre Google Sheets: https://docs.google.com/spreadsheets/d/1PFBCQqju5ZQFZz1WwRNSNmjSG9_9_2XVBwNcSPUS-SI
2. Ve a la pestaña "Cotizaciones_Master"
3. Ahí encontrarás todas las cotizaciones guardadas

---

## 🎉 **¡Sistema Listo para Usar!**

El sistema de cotizaciones está completamente funcional y listo para uso profesional. Todas las funcionalidades están integradas y probadas.

**¿Necesitas ayuda?** Contacta al equipo de desarrollo o consulta este manual.
