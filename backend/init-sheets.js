const { google } = require('googleapis');
const path = require('path');
require('dotenv').config();

async function initializeGoogleSheets() {
  try {
    // Configurar autenticación
    const auth = new google.auth.GoogleAuth({
      keyFile: path.resolve(__dirname, '../credentials.json'),
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });
    const spreadsheetId = process.env.GOOGLE_SHEET_ID;

    console.log('🔧 Inicializando pestañas de Google Sheets...');
    console.log('📄 Spreadsheet ID:', spreadsheetId);

    // Definir las pestañas y sus headers
    const sheetConfigs = [
      {
        title: 'Cotizaciones_Master',
        headers: [
          'ID_Cotizacion',
          'Fecha_Creacion',
          'Titulo',
          'Pieza',
          'Variantes',
          'Marca',
          'Modelo',
          'Cotizado_Por',
          'Precio_MXN',
          'Dias_Entrega',
          'Vigencia',
          'Comentarios',
          'Notas',
          'Estado',
          'Cliente',
          'Total_Soportes',
          'Fecha_Modificacion'
        ]
      },
      {
        title: 'Cotizaciones_Soporte',
        headers: [
          'ID_Soporte',
          'ID_Cotizacion_Master',
          'Plataforma',
          'Producto',
          'Precio_MXN',
          'Tiempo_Entrega',
          'Calificacion',
          'URL',
          'Fecha_Agregado',
          'Activo'
        ]
      },
      {
        title: 'Busquedas_Realizadas',
        headers: [
          'ID_Busqueda',
          'Fecha_Busqueda',
          'Marca',
          'Modelo',
          'Pieza',
          'Resultados_Encontrados',
          'Precio_Promedio',
          'Tiempo_Promedio',
          'Usuario',
          'Session_ID'
        ]
      },
      {
        title: 'Configuracion',
        headers: [
          'Parametro',
          'Valor',
          'Descripcion',
          'Fecha_Modificacion'
        ]
      },
      {
        title: 'Proveedores',
        headers: [
          'Proveedor',
          'Contacto',
          'Telefono',
          'Email',
          'Ciudad',
          'Especialidad',
          'Color',
          'Fecha_Registro'
        ]
      },
      {
        title: 'Directorio',
        headers: [
          'Proveedor',
          'Marca',
          'Modelo',
          'Pieza',
          'Precio',
          'Tiempo_Entrega',
          'Disponibilidad',
          'Fecha_Actualizacion'
        ]
      }
    ];

    // Obtener información actual del spreadsheet
    const spreadsheet = await sheets.spreadsheets.get({
      spreadsheetId: spreadsheetId
    });

    const existingSheets = spreadsheet.data.sheets.map(sheet => sheet.properties.title);
    console.log('📋 Pestañas existentes:', existingSheets);

    // Crear o actualizar cada pestaña
    for (const config of sheetConfigs) {
      if (!existingSheets.includes(config.title)) {
        console.log(`➕ Creando pestaña: ${config.title}`);
        
        // Crear la pestaña
        await sheets.spreadsheets.batchUpdate({
          spreadsheetId: spreadsheetId,
          resource: {
            requests: [{
              addSheet: {
                properties: {
                  title: config.title
                }
              }
            }]
          }
        });

        // Agregar headers
        await sheets.spreadsheets.values.update({
          spreadsheetId: spreadsheetId,
          range: `${config.title}!A1:${String.fromCharCode(65 + config.headers.length - 1)}1`,
          valueInputOption: 'RAW',
          resource: {
            values: [config.headers]
          }
        });

        console.log(`✅ Pestaña ${config.title} creada con ${config.headers.length} columnas`);
      } else {
        console.log(`ℹ️ Pestaña ${config.title} ya existe`);
      }
    }

    // Agregar configuraciones por defecto si no existen
    console.log('⚙️ Configurando valores por defecto...');
    
    try {
      const configData = await sheets.spreadsheets.values.get({
        spreadsheetId: spreadsheetId,
        range: 'Configuracion!A:D'
      });

      const existingConfig = configData.data.values || [];
      
      if (existingConfig.length <= 1) { // Solo headers o vacío
        const defaultConfig = [
          ['USUARIO_DEFECTO', 'Hospital del Móvil', 'Usuario por defecto para cotizaciones', new Date().toISOString()],
          ['VIGENCIA_DEFECTO', '30 días', 'Vigencia por defecto para cotizaciones', new Date().toISOString()],
          ['DIAS_ENTREGA_DEFECTO', '3', 'Días de entrega por defecto', new Date().toISOString()],
          ['PRECIO_MINIMO_ALERTA', '1000', 'Precio mínimo para alertas', new Date().toISOString()],
          ['EMAIL_NOTIFICACIONES', 'zonarosa@hospitaldelmovil.com.mx', 'Email para notificaciones', new Date().toISOString()],
          ['WHATSAPP_NUMERO', '+525555788393', 'Número de WhatsApp', new Date().toISOString()]
        ];

        await sheets.spreadsheets.values.append({
          spreadsheetId: spreadsheetId,
          range: 'Configuracion!A:D',
          valueInputOption: 'RAW',
          resource: {
            values: defaultConfig
          }
        });

        console.log('✅ Configuraciones por defecto agregadas');
      }
    } catch (error) {
      console.log('⚠️ Error configurando valores por defecto:', error.message);
    }

    console.log('🎉 ¡Inicialización completada exitosamente!');
    console.log('🔗 Puedes ver tu spreadsheet en: https://docs.google.com/spreadsheets/d/' + spreadsheetId);

  } catch (error) {
    console.error('❌ Error inicializando Google Sheets:', error);
    process.exit(1);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  initializeGoogleSheets();
}

module.exports = { initializeGoogleSheets };
