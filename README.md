# 🏥 COTIZADOR - Hospital del Móvil

Sistema profesional de cotización de refacciones móviles para Hospital del Móvil.

## 📱 Descripción

COTIZADOR es una aplicación web completa diseñada para generar cotizaciones profesionales de refacciones y reparaciones de dispositivos móviles. El sistema permite comparar precios entre múltiples plataformas, generar gráficos interactivos y crear cotizaciones exportables.

## ✨ Características Principales

### 🔍 Sistema de Búsqueda Inteligente
- Búsqueda por ID de cotización o nombre de pieza
- Integración preparada con Google Sheets API
- Procesamiento de datos de cotización completos

### 📊 Análisis Visual Avanzado
- **Gráfico interactivo** precio vs tiempo de entrega
- **Líneas de referencia** para dispositivos usados y nuevos
- **Colores por plataforma**: eBay (blanco), Amazon (azul), MercadoLibre (amarillo), AliExpress (rojo)
- **Tooltips informativos** con datos detallados

### 🏷️ Comparativas Inteligentes
- Tarjetas comparativas de dispositivos usados vs nuevos
- Cálculo automático de porcentajes pieza vs dispositivo completo
- Estadísticas detalladas (mín/promedio/máx)

### 📋 Tabla de Datos Avanzada
- **Filtrado por columnas**
- **Ordenamiento ascendente/descendente**
- **Contraer/expandir tabla**
- **Limpiar filtros** con un click
- **Feedback visual** de todas las acciones

### 💼 Sistema de Cotizaciones Profesional
- **Múltiples cotizaciones** simultáneas
- **Campos editables**: nombre, precio, tiempo, notas, vigencia, condiciones
- **Seguimiento interno** completo
- **Exportación** en HTML, PDF y JPG

### 🌐 Exportación HTML Mejorada
- **Botones flotantes interactivos**:
  - 📱 WhatsApp con mensaje personalizado
  - ☎️ Llamada directa
  - 📍 Google Maps ubicación
  - 🔗 Compartir nativo
  - 🖨️ Imprimir/PDF
  - 💾 Guardar localmente

- **Redes sociales integradas**:
  - Facebook, Instagram, TikTok
  - Website, Email, Google Reviews
  - Enlaces directos funcionales

## 🚀 Tecnologías Utilizadas

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Gráficos**: Chart.js
- **Diseño**: CSS Grid, Flexbox, Responsive Design
- **Iconos**: SVG optimizados
- **Animaciones**: CSS Animations, Transitions

## 📁 Estructura del Proyecto

```
Cotizador/
├── cotizador-completo.html    # Aplicación principal
├── credentials.json           # Configuración API (no incluido)
├── index.html                 # Página de inicio
├── package.json              # Dependencias del proyecto
├── README.md                 # Documentación
├── .gitignore                # Archivos excluidos de Git
├── backend/                  # Servidor backend (opcional)
│   ├── server.js
│   └── routes/
│       └── api.js
└── precio-service/           # Servicio de precios (opcional)
    ├── package.json
    └── precio-service.js
```

## 🔧 Instalación y Uso

### Opción 1: Uso Directo
1. Clona el repositorio:
   ```bash
   git clone https://github.com/tu-usuario/Cotizador.git
   cd Cotizador
   ```

2. Abre `cotizador-completo.html` en tu navegador

### Opción 2: Servidor Local
1. Con Python:
   ```bash
   python -m http.server 8000
   ```

2. Con Node.js:
   ```bash
   npx serve .
   ```

3. Visita `http://localhost:8000`

## 💡 Cómo Usar

1. **Buscar**: Ingresa un ID de cotización o nombre de pieza
2. **Analizar**: Revisa el gráfico interactivo y tarjetas comparativas
3. **Filtrar**: Usa los controles avanzados de la tabla
4. **Cotizar**: Crea cotizaciones con el botón "+"
5. **Exportar**: Comparte en HTML con botones interactivos

## 🎨 Características de UX/UI

- **Diseño Responsive** (desktop/mobile)
- **Animaciones suaves** y micro-interacciones
- **Colores corporativos** Hospital del Móvil
- **Tooltips informativos**
- **Feedback visual** en todas las acciones
- **Gradientes modernos** y efectos visuales

## 🔮 Próximas Funcionalidades

- [ ] Integración con APIs reales (eBay, Amazon, MercadoLibre, AliExpress)
- [ ] Exportación PDF/JPG nativa
- [ ] Base de datos para persistencia
- [ ] Sistema de autenticación
- [ ] Dashboard administrativo
- [ ] Notificaciones push
- [ ] Modo offline

## 📞 Contacto - Hospital del Móvil

- **Dirección**: Florencia 70 Local "F", Colonia Juárez (Zona Rosa)
- **Teléfono**: +52(55) 5207-7189
- **WhatsApp**: 55 7883 9360
- **Email**: zonarosa@hospitaldelmovil.com.mx
- **Web**: [www.hospitaldelmovil.com.mx](https://www.hospitaldelmovil.com.mx)

### Redes Sociales
- [Facebook](https://www.facebook.com/hospitaldeImovil)
- [Instagram](https://www.instagram.com/hospitaldelmovil.mx)
- [TikTok](https://www.tiktok.com/@hospitaldelmovilmx)

## 📄 Licencia

© 2025 Hospital del Móvil. Todos los derechos reservados.

---

**Desarrollado con ❤️ para Hospital del Móvil**