const express = require('express');
const { google } = require('googleapis');
const path = require('path');
const { buscarEnPlataformas } = require('../ecommerce');

// Configurar dotenv después de importar path
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const router = express.Router();

// --- Configuración de Google Sheets ---
const auth = new google.auth.GoogleAuth({
  keyFile: path.resolve(__dirname, '../../credentials.json'),
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});

const sheets = google.sheets({ version: 'v4', auth });

// IDs de Google Sheets
const SPREADSHEET_ID = '1PFBCQqju5ZQFZz1WwRNSNmjSG9_9_2XVBwNcSPUS-SI'; // Cotizaciones
const DATABASE_SPREADSHEET_ID = '1uumDF1WGw3c1kmbYXI0b9Vn-o022XSAKN8AFQIpFwOk'; // Base de datos de consultas

console.log('✅ Google Sheets configurado con IDs:');
console.log('📊 Cotizaciones:', SPREADSHEET_ID);
console.log('💾 Base de datos:', DATABASE_SPREADSHEET_ID);

// --- Datos Simulados (Fallback) ---
const datosSimulados = {
  'COT-001': {
    'ID': 'COT-001',
    'Marca': 'Samsung',
    'Modelo': 'Galaxy S22 Plus',
    'Pieza': 'Pantalla OLED',
    'Cliente': 'Juan Pérez',
    'Fecha': '2025-09-27',
    'Amazon_Precio': '1299',
    'Amazon_Envio': '99',
    'Amazon_Tiempo': '2',
    'Amazon_Calificacion': '4.7',
    'ML_Precio': '1180',
    'ML_Envio': '0',
    'ML_Tiempo': '3',
    'ML_Calificacion': '4.5',
    'AliExpress_Precio': '890',
    'AliExpress_Envio': '150',
    'AliExpress_Tiempo': '10',
    'AliExpress_Calificacion': '4.2',
    'eBay_Precio': '1350',
    'eBay_Envio': '120',
    'eBay_Tiempo': '7',
    'eBay_Calificacion': '4.6',
    'Dispositivo_Usado_Min': '7200',
    'Dispositivo_Usado_Min_Envio': '0',
    'Dispositivo_Usado_Min_URL': 'https://articulo.mercadolibre.com.mx/dispositivo-usado-s22-min',
    'Dispositivo_Usado_Min_Fuente': 'MercadoLibre MX',
    'Dispositivo_Usado_Min_Proveedor': 'Tienda Oficial Samsung',
    'Dispositivo_Usado_Promedio': '7800',
    'Dispositivo_Usado_Promedio_Envio': '150',
    'Dispositivo_Usado_Promedio_URL': 'https://www.amazon.com.mx/usado-s22-promedio',
    'Dispositivo_Usado_Promedio_Fuente': 'Amazon MX',
    'Dispositivo_Usado_Promedio_Proveedor': 'Amazon Renewed',
    'Dispositivo_Usado_Max': '8400',
    'Dispositivo_Usado_Max_Envio': '250',
    'Dispositivo_Usado_Max_URL': 'https://www.facebook.com/marketplace/dispositivo-usado-s22',
    'Dispositivo_Usado_Max_Fuente': 'Proveedor local CDMX',
    'Dispositivo_Usado_Max_Proveedor': 'Hospital del Móvil',
    'Dispositivo_Nuevo_Min': '11999',
    'Dispositivo_Nuevo_Min_Envio': '0',
    'Dispositivo_Nuevo_Min_URL': 'https://www.amazon.com.mx/samsung-galaxy-s22-nuevo',
    'Dispositivo_Nuevo_Min_Fuente': 'Amazon MX',
    'Dispositivo_Nuevo_Min_Proveedor': 'Samsung Store',
    'Dispositivo_Nuevo_Promedio': '12499',
    'Dispositivo_Nuevo_Promedio_Envio': '199',
    'Dispositivo_Nuevo_Promedio_URL': 'https://articulo.mercadolibre.com.mx/mlm-12345',
    'Dispositivo_Nuevo_Promedio_Fuente': 'MercadoLibre MX',
    'Dispositivo_Nuevo_Promedio_Proveedor': 'Mercado Platinum',
    'Dispositivo_Nuevo_Max': '13499',
    'Dispositivo_Nuevo_Max_Envio': '299',
    'Dispositivo_Nuevo_Max_URL': 'https://www.liverpool.com.mx/tienda/dispositivo-s22',
    'Dispositivo_Nuevo_Max_Fuente': 'Proveedor local CDMX',
    'Dispositivo_Nuevo_Max_Proveedor': 'Liverpool Insurgentes'
  },
  'COT-002': {
    'ID': 'COT-002',
    'Marca': 'Apple',
    'Modelo': 'MacBook Pro',
    'Pieza': 'Teclado',
    'Cliente': 'María García',
    'Fecha': '2025-09-26',
    'Amazon_Precio': '899',
    'Amazon_Envio': '0',
    'Amazon_Tiempo': '1',
    'Amazon_Calificacion': '4.8',
    'ML_Precio': '950',
    'ML_Envio': '50',
    'ML_Tiempo': '2',
    'ML_Calificacion': '4.6',
    'Dispositivo_Usado_Min': '13500',
    'Dispositivo_Usado_Min_Envio': '0',
    'Dispositivo_Usado_Min_URL': 'https://articulo.mercadolibre.com.mx/macbook-pro-usada',
    'Dispositivo_Usado_Min_Fuente': 'MercadoLibre MX',
    'Dispositivo_Usado_Min_Proveedor': 'Apple Reseller',
    'Dispositivo_Usado_Promedio': '14800',
    'Dispositivo_Usado_Promedio_Envio': '220',
    'Dispositivo_Usado_Promedio_URL': 'https://www.amazon.com.mx/macbook-pro-usada',
    'Dispositivo_Usado_Promedio_Fuente': 'Amazon MX',
    'Dispositivo_Usado_Promedio_Proveedor': 'Amazon Renewed',
    'Dispositivo_Usado_Max': '15999',
    'Dispositivo_Usado_Max_Envio': '350',
    'Dispositivo_Usado_Max_URL': 'https://www.facebook.com/marketplace/macbook-pro',
    'Dispositivo_Usado_Max_Fuente': 'Proveedor local Guadalajara',
    'Dispositivo_Usado_Max_Proveedor': 'TechShop GDL',
    'Dispositivo_Nuevo_Min': '26999',
    'Dispositivo_Nuevo_Min_Envio': '0',
    'Dispositivo_Nuevo_Min_URL': 'https://www.apple.com/mx/macbook-pro-13',
    'Dispositivo_Nuevo_Min_Fuente': 'Apple MX',
    'Dispositivo_Nuevo_Min_Proveedor': 'Apple Store en línea',
    'Dispositivo_Nuevo_Promedio': '27999',
    'Dispositivo_Nuevo_Promedio_Envio': '299',
    'Dispositivo_Nuevo_Promedio_URL': 'https://www.amazon.com.mx/macbook-pro-nuevo',
    'Dispositivo_Nuevo_Promedio_Fuente': 'Amazon MX',
    'Dispositivo_Nuevo_Promedio_Proveedor': 'Amazon México',
    'Dispositivo_Nuevo_Max': '28999',
    'Dispositivo_Nuevo_Max_Envio': '399',
    'Dispositivo_Nuevo_Max_URL': 'https://articulo.mercadolibre.com.mx/macbook-pro-nueva',
    'Dispositivo_Nuevo_Max_Fuente': 'MercadoLibre MX',
    'Dispositivo_Nuevo_Max_Proveedor': 'Liverpool Online'
  }
};

// --- Rutas de la API ---

// Ruta para obtener todas las cotizaciones
router.get('/cotizaciones', async (req, res) => {
  try {
    console.log('🔍 Obteniendo todas las cotizaciones...');
    
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'A:Z',
    });
    
    const rows = response.data.values;
    if (!rows || rows.length === 0) {
      console.log('📝 No hay datos en el sheet, usando datos simulados');
      return res.json(Object.values(datosSimulados));
    }
    
    // Convertir filas a objetos (primera fila = headers)
    const headers = rows[0];
    const cotizaciones = rows.slice(1).map(row => {
      const cotizacion = {};
      headers.forEach((header, index) => {
        cotizacion[header] = row[index] || '';
      });
      return cotizacion;
    });
    
    console.log(`✅ Se encontraron ${cotizaciones.length} cotizaciones`);
    res.json(cotizaciones);
  } catch (error) {
    console.error('❌ Error obteniendo cotizaciones:', error);
    console.log('📝 Fallback: usando datos simulados');
    res.json(Object.values(datosSimulados));
  }
});

router.get('/precios', async (req, res) => {
  const { producto } = req.query;
  if (!producto) {
    return res.status(400).json({ error: 'El parámetro "producto" es requerido' });
  }

  try {
    const resultados = await buscarEnPlataformas(producto);
    res.json(resultados ?? []);
  } catch (error) {
    console.error('❌ Error al consultar precios en plataformas:', error);
    res.status(500).json({ error: 'Error al buscar en plataformas de e-commerce' });
  }
});

router.get('/buscar', async (req, res) => {
  const { cotizacion } = req.query;
  if (!cotizacion) {
    return res.status(400).json({ error: 'El parámetro "cotizacion" es requerido' });
  }

  try {
    const spreadsheetId = process.env.GOOGLE_SHEET_ID || SPREADSHEET_ID;
    const range = process.env.GOOGLE_SHEET_RANGE || "'Cotización'!A:Z";

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    const rows = response.data?.values || [];
    if (!rows.length) {
      return res.status(404).json({ error: 'No se encontraron cotizaciones' });
    }

    const headers = rows[0];
    const registro = rows.slice(1).find(row => {
      const id = row[0] ? String(row[0]).trim().toLowerCase() : '';
      return id === String(cotizacion).trim().toLowerCase();
    });

    if (!registro) {
      return res.status(404).json({ error: 'Cotización no encontrada' });
    }

    const cotizacionObj = {};
    headers.forEach((header, index) => {
      cotizacionObj[header] = registro[index] || '';
    });

    res.json({ cotizacion: cotizacionObj });
  } catch (error) {
    console.error('❌ Error consultando cotización en Google Sheets:', error);
    res.status(500).json({ error: 'Error al consultar la cotización' });
  }
});

// Ruta para obtener cotización por ID
router.get('/cotizaciones/:id', async (req, res) => {
  const cotizacionId = req.params.id;
  console.log(`[DEBUG] ----- INICIO BÚSQUEDA para ID: ${cotizacionId} -----`);

  try {
    console.log(`[DEBUG] Intentando obtener datos de Google Sheet...`);
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'A:Z',
    });
    
    const rows = response.data.values;
    if (!rows || rows.length === 0) {
      console.log('[DEBUG] Google Sheet está vacío o no devolvió datos.');
      console.log(`[DEBUG] Buscando en datos simulados con la clave: "${cotizacionId}"`);
      const simulado = datosSimulados[cotizacionId];
      if (simulado) {
        console.log('[DEBUG] ✅ Encontrado en datos simulados (desde rama de sheet vacío).', simulado);
        await registrarConsulta(cotizacionId, 'busqueda_simulada');
        return res.json([simulado]);
      } else {
        console.log('[DEBUG] ❌ No encontrado en datos simulados. Devolviendo 404.');
        return res.status(404).json({ error: 'Cotización no encontrada en sheet vacío ni en datos simulados' });
      }
    }
    
    console.log(`[DEBUG] Se obtuvieron ${rows.length} filas de Google Sheet. Procesando...`);
    const headers = rows[0];
    const cotizaciones = rows.slice(1).map(row => {
      const cotizacion = {};
      headers.forEach((header, index) => {
        cotizacion[header] = row[index] || '';
      });
      return cotizacion;
    });
    
    console.log(`[DEBUG] Buscando ID "${cotizacionId}" en las ${cotizaciones.length} cotizaciones del sheet.`);
    const cotizacionEncontrada = cotizaciones.filter(c => 
      c.ID && c.ID.toString().toLowerCase() === cotizacionId.toLowerCase()
    );
    
    if (cotizacionEncontrada.length === 0) {
      console.log('[DEBUG] ❌ No se encontró el ID en Google Sheet.');
      console.log(`[DEBUG] Buscando en datos simulados con la clave: "${cotizacionId}"`);
      const simulado = datosSimulados[cotizacionId];
      if (simulado) {
        console.log('[DEBUG] ✅ Encontrado en datos simulados (como fallback de sheet).', simulado);
        await registrarConsulta(cotizacionId, 'busqueda_simulada');
        return res.json([simulado]);
      } else {
        console.log('[DEBUG] ❌ No encontrado en datos simulados. Devolviendo 404.');
        return res.status(404).json({ error: 'Cotización no encontrada en sheet ni en datos simulados' });
      }
    }
    
    console.log('[DEBUG] ✅ Cotización encontrada en Google Sheet:', cotizacionEncontrada[0]);
    await registrarConsulta(cotizacionId, 'busqueda');
    
    console.log(`[DEBUG] ----- FIN BÚSQUEDA para ID: ${cotizacionId} -----`);
    res.json(cotizacionEncontrada);

  } catch (error) {
    console.error('❌ Error catastrófico en la ruta /cotizaciones/:id', error);
    console.log(`[DEBUG] El error ocurrió. Intentando fallback a datos simulados con la clave: "${cotizacionId}"`);
    const simulado = datosSimulados[cotizacionId];
    
    if (simulado) {
      console.log('[DEBUG] ✅ Encontrado en datos simulados (después de error).', simulado);
      await registrarConsulta(cotizacionId, 'busqueda_error');
      return res.json([simulado]);
    } else {
      console.log('[DEBUG] ❌ No encontrado en datos simulados tras error. Devolviendo 404.');
      return res.status(500).json({ 
        error: 'Error del servidor al buscar la cotización',
        detalle: error.message
      });
    }
  }
});

// Función auxiliar para registrar consultas
async function registrarConsulta(cotizacionId, accion) {
  try {
    const values = [
      [cotizacionId, accion, new Date().toISOString(), 'Sistema Web']
    ];
    
    await sheets.spreadsheets.values.append({
      spreadsheetId: DATABASE_SPREADSHEET_ID,
      range: 'A:Z', // Se ajustará automáticamente
      valueInputOption: 'USER_ENTERED',
      resource: { values }
    });
    
    console.log('📝 Consulta registrada en base de datos');
  } catch (dbError) {
    console.warn('⚠️ Error registrando consulta (continúa):', dbError.message);
  }
}

// Ruta de prueba
router.get('/test', (req, res) => {
  res.json({ 
    message: 'API funcionando correctamente',
    timestamp: new Date().toISOString(),
    sheets: {
      cotizaciones: SPREADSHEET_ID,
      database: DATABASE_SPREADSHEET_ID
    }
  });
});

module.exports = router;