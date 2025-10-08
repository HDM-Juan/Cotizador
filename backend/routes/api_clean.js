const express = require('express');
const { google } = require('googleapis');
const path = require('path');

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
    'eBay_Calificacion': '4.6'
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
    'ML_Calificacion': '4.6'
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

// Ruta para obtener cotización por ID
router.get('/cotizaciones/:id', async (req, res) => {
  try {
    const cotizacionId = req.params.id;
    console.log('🔎 Buscando cotización por ID:', cotizacionId);
    
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'A:Z',
    });
    
    const rows = response.data.values;
    if (!rows || rows.length === 0) {
      console.log('📝 No hay datos en el sheet, usando datos simulados');
      if (datosSimulados[cotizacionId]) {
        await registrarConsulta(cotizacionId, 'busqueda_simulada');
        return res.json([datosSimulados[cotizacionId]]);
      } else {
        return res.status(404).json({ error: 'Cotización no encontrada' });
      }
    }
    
    // Convertir filas a objetos
    const headers = rows[0];
    const cotizaciones = rows.slice(1).map(row => {
      const cotizacion = {};
      headers.forEach((header, index) => {
        cotizacion[header] = row[index] || '';
      });
      return cotizacion;
    });
    
    // Buscar por ID
    const cotizacion = cotizaciones.filter(c => 
      c.ID && c.ID.toString().toLowerCase() === cotizacionId.toLowerCase()
    );
    
    if (cotizacion.length === 0) {
      console.log('❌ Cotización no encontrada en sheet, probando datos simulados');
      if (datosSimulados[cotizacionId]) {
        await registrarConsulta(cotizacionId, 'busqueda_simulada');
        return res.json([datosSimulados[cotizacionId]]);
      } else {
        return res.status(404).json({ error: 'Cotización no encontrada' });
      }
    }
    
    console.log('✅ Cotización encontrada:', cotizacion[0]);
    
    // Registrar la consulta en la base de datos
    await registrarConsulta(cotizacionId, 'busqueda');
    
    res.json(cotizacion);
  } catch (error) {
    console.error('❌ Error obteniendo cotización:', error);
    console.log('📝 Fallback: usando datos simulados');
    
    if (datosSimulados[req.params.id]) {
      await registrarConsulta(req.params.id, 'busqueda_error');
      return res.json([datosSimulados[req.params.id]]);
    } else {
      return res.status(404).json({ error: 'Cotización no encontrada' });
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