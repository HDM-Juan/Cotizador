const express = require('express');
const { google } = require('googleapis');
const path = require('path');
const { buscarEnPlataformas } = require('../ecommerce');

// Configurar dotenv después de importar path
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const router = express.Router();

// --- Datos Simulados (Offline) ---
const datosSimulados = {
  'COT-001': {
    'ID_Cotizador': 'COT-001',
    'ID_Cotización': 'COT-001',
    'Dispositivo': 'celular',
    'Marca': 'Samsung',
    'Modelo': 'Galaxy S22 Plus',
    'Pieza': 'Pantalla OLED',
    'Estado': 'Nuevo',
    'Cliente': 'Juan Pérez',
    'Fecha': '2025-09-27'
  },
  'COT-002': {
    'ID_Cotizador': 'COT-002',
    'ID_Cotización': 'COT-002',
    'Dispositivo': 'laptop',
    'Marca': 'Apple',
    'Modelo': 'MacBook Pro',
    'Pieza': 'Teclado',
    'Estado': 'Usado',
    'Cliente': 'María García',
    'Fecha': '2025-09-26'
  }
};

// --- Configuración de Google Sheets ---
const auth = new google.auth.GoogleAuth({
  keyFile: path.resolve(__dirname, '../../credentials.json'),
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});

const sheets = google.sheets({ version: 'v4', auth });

// IDs de Google Sheets
const SPREADSHEET_ID = '1PFBCQqju5ZQFZz1WwRNSNmjSG9_9_2XVBwNcSPUS-SI'; // Cotizaciones
const DATABASE_SPREADSHEET_ID = '1uumDF1WGw3c1kmbYXI0b9Vn-o022XSAKN8AFQIpFwOk'; // Base de datos de consultas

// Usar el ID fijo para cotizaciones
const COTIZACIONES_SPREADSHEET_ID = SPREADSHEET_ID;

console.log('✅ Google Sheets configurado con IDs:');
console.log('📊 Cotizaciones:', SPREADSHEET_ID);
console.log('💾 Base de datos:', DATABASE_SPREADSHEET_ID);

// --- Funciones auxiliares para Google Sheets ---

async function appendToSheet(sheetName, values) {
  try {
    const response = await sheets.spreadsheets.values.append({
      spreadsheetId: COTIZACIONES_SPREADSHEET_ID,
      range: `${sheetName}!A:Z`,
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      resource: {
        values: [values]
      }
    });
    return response.data;
  } catch (error) {
    console.error(`Error añadiendo a ${sheetName}:`, error);
    throw error;
  }
}

async function getFromSheet(sheetName, range = 'A:Z') {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: COTIZACIONES_SPREADSHEET_ID,
      range: `${sheetName}!${range}`
    });
    return response.data.values || [];
  } catch (error) {
    console.error(`Error leyendo de ${sheetName}:`, error);
    throw error;
  }
}

async function updateSheet(sheetName, range, values) {
  try {
    const response = await sheets.spreadsheets.values.update({
      spreadsheetId: COTIZACIONES_SPREADSHEET_ID,
      range: `${sheetName}!${range}`,
      valueInputOption: 'RAW',
      resource: {
        values: values
      }
    });
    return response.data;
  } catch (error) {
    console.error(`Error actualizando ${sheetName}:`, error);
    throw error;
  }
}

function generarID(prefix = 'COT') {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `${prefix}-${timestamp}-${random}`;
}

// --- Rutas de la API ---

router.get('/buscar', async (req, res) => {
  const { cotizacion } = req.query;
  console.log('🔎 Buscando cotización:', cotizacion);
  if (!cotizacion) {
    console.error('❌ ID de cotización no proporcionado');
    return res.status(400).json({ error: 'ID requerido' });
  }

  // Función para manejar el fallback a datos simulados
  const fallbackOffline = () => {
    if (datosSimulados[cotizacion]) {
      console.log('✅ Cotización encontrada (modo offline):', datosSimulados[cotizacion]);
      return res.json({ cotizacion: datosSimulados[cotizacion] });
    }
    console.warn('❌ Cotización no encontrada (modo offline):', cotizacion);
    return res.status(404).json({ error: 'No encontrada (offline)' });
  };

  // Si no hay COTIZACIONES_SPREADSHEET_ID, usar directamente el modo offline
  if (!COTIZACIONES_SPREADSHEET_ID) {
    return fallbackOffline();
  }

  try {
    console.log('🌐 Intentando conectar a Google Sheets...');
    console.log('📊 Usando hoja de cotizaciones:', COTIZACIONES_SPREADSHEET_ID);
    
    // Primero, obtener la lista de hojas para ver qué hojas están disponibles
    const sheetInfo = await sheets.spreadsheets.get({
      spreadsheetId: COTIZACIONES_SPREADSHEET_ID,
    });
    
    const sheetNames = sheetInfo.data.sheets.map(sheet => sheet.properties.title);
    console.log('📋 Hojas disponibles:', sheetNames);
    
    // Buscar en la primera hoja disponible (generalmente donde están las cotizaciones)
    const targetSheet = sheetNames[0] || 'Hoja 1';
    console.log('🎯 Buscando en hoja:', targetSheet);
    
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: COTIZACIONES_SPREADSHEET_ID,
      range: `'${targetSheet}'!A:Z`,
    });
    
    console.log('✅ Conexión exitosa a Google Sheets');
    const rows = response.data.values;
    if (!rows || rows.length === 0) {
      console.error('❌ No se encontraron filas en la hoja:', targetSheet);
      return fallbackOffline();
    }
    
    const headers = rows[0];
    console.log('📝 Encabezados encontrados:', headers);
    
    // Buscar la cotización por ID (generalmente en la primera columna)
    const row = rows.find(r => r[0] === cotizacion);
    if (!row) {
      console.warn('❌ Cotización no encontrada en Google Sheets:', cotizacion);
      return fallbackOffline();
    }
    
    const data = headers.reduce((o, h, i) => ({ ...o, [h]: row[i] || '' }), {});
    console.log('✅ Cotización encontrada:', data);
    res.json({ cotizacion: data });
    
  } catch (err) {
    const isConnectionError = err.message.includes('ENOTFOUND') || err.message.includes('getaddrinfo') || err.message.includes('timeout');
    if (isConnectionError) {
      console.log('🔄 Sin conexión a Google Sheets, usando datos simulados...');
      return fallbackOffline();
    }

    console.error('❌ Error accediendo a Google Sheets:', err.message);
    return res.status(500).json({ error: 'Error interno del servidor: ' + err.message });
  }
});

router.post('/guardar', async (req, res) => {
  const { id, precio } = req.body;
  try {
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Resultados!A:B',
      valueInputOption: 'RAW',
      requestBody: { values: [[id, precio, new Date().toISOString()]] }
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'No guardado' });
  }
});

router.get('/precios', async (req, res) => {
  const { producto } = req.query;
  if (!producto) {
    return res.status(400).json({ error: 'El parámetro "producto" es requerido' });
  }
  try {
    const resultados = await buscarEnPlataformas(producto);
    res.json(resultados);
  } catch (err) {
    res.status(500).json({ error: 'Error al buscar en plataformas de e-commerce' });
  }
});

// --- Endpoints para Cotizaciones ---

// POST /api/cotizaciones - Crear nueva cotización
router.post('/cotizaciones', async (req, res) => {
  try {
    const {
      titulo,
      pieza,
      variantes,
      marca,
      modelo,
      cotizadoPor,
      precio,
      diasEntrega,
      vigencia,
      comentarios,
      notas,
      soportes = []
    } = req.body;

    // Validaciones básicas
    if (!titulo || !pieza || !precio) {
      return res.status(400).json({ 
        error: 'Título, pieza y precio son campos obligatorios' 
      });
    }

    const idCotizacion = generarID('COT');
    const fecha = new Date().toISOString();

    // Datos para la pestaña Cotizaciones_Master
    const cotizacionMaster = [
      idCotizacion,
      fecha,
      titulo,
      pieza,
      variantes || '',
      marca || '',
      modelo || '',
      cotizadoPor || '',
      parseFloat(precio) || 0,
      parseInt(diasEntrega) || 0,
      vigencia || '',
      comentarios || '',
      notas || '',
      'Activa',
      '', // Cliente (futuro)
      soportes.length,
      fecha
    ];

    // Guardar cotización master
    await appendToSheet('Cotizaciones_Master', cotizacionMaster);

    // Guardar soportes si existen
    for (const soporte of soportes) {
      const idSoporte = generarID('SUP');
      const soporteData = [
        idSoporte,
        idCotizacion,
        soporte.plataforma || '',
        soporte.producto || '',
        parseFloat(soporte.precio) || 0,
        parseInt(soporte.tiempo) || 0,
        soporte.calificacion || '',
        soporte.url || '',
        fecha,
        true
      ];
      await appendToSheet('Cotizaciones_Soporte', soporteData);
    }

    // Registrar búsqueda si viene de una búsqueda
    if (req.body.busquedaData) {
      const busquedaData = [
        generarID('BUS'),
        fecha,
        marca || '',
        modelo || '',
        pieza || '',
        req.body.busquedaData.resultados || 0,
        req.body.busquedaData.precioPromedio || 0,
        req.body.busquedaData.tiempoPromedio || 0,
        cotizadoPor || '',
        req.sessionID || ''
      ];
      await appendToSheet('Busquedas_Realizadas', busquedaData);
    }

    res.json({
      success: true,
      id: idCotizacion,
      message: 'Cotización guardada exitosamente'
    });

  } catch (error) {
    console.error('Error creando cotización:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor al crear cotización' 
    });
  }
});

// GET /api/cotizaciones - Obtener todas las cotizaciones
router.get('/cotizaciones', async (req, res) => {
  try {
    const { estado, usuario, desde, hasta } = req.query;
    
    const cotizaciones = await getFromSheet('Cotizaciones_Master');
    
    if (cotizaciones.length === 0) {
      return res.json([]);
    }

    // La primera fila son los headers
    const headers = cotizaciones[0];
    const datos = cotizaciones.slice(1);

    const cotizacionesFormateadas = datos.map(row => {
      const cotizacion = {};
      headers.forEach((header, index) => {
        cotizacion[header] = row[index] || '';
      });
      return cotizacion;
    });

    // Aplicar filtros si se proporcionan
    let resultado = cotizacionesFormateadas;

    if (estado) {
      resultado = resultado.filter(c => c.Estado === estado);
    }

    if (usuario) {
      resultado = resultado.filter(c => 
        c.Cotizado_Por.toLowerCase().includes(usuario.toLowerCase())
      );
    }

    if (desde) {
      resultado = resultado.filter(c => 
        new Date(c.Fecha_Creacion) >= new Date(desde)
      );
    }

    if (hasta) {
      resultado = resultado.filter(c => 
        new Date(c.Fecha_Creacion) <= new Date(hasta)
      );
    }

    res.json(resultado);

  } catch (error) {
    console.error('Error obteniendo cotizaciones:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor al obtener cotizaciones' 
    });
  }
});

// GET /api/cotizaciones/:id - Obtener una cotización específica
router.get('/cotizaciones/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const cotizaciones = await getFromSheet('Cotizaciones_Master');
    const soportes = await getFromSheet('Cotizaciones_Soporte');
    
    if (cotizaciones.length === 0) {
      return res.status(404).json({ error: 'Cotización no encontrada' });
    }

    // Buscar la cotización
    const headers = cotizaciones[0];
    const datos = cotizaciones.slice(1);
    
    const cotizacionRow = datos.find(row => row[0] === id);
    
    if (!cotizacionRow) {
      return res.status(404).json({ error: 'Cotización no encontrada' });
    }

    // Formatear cotización
    const cotizacion = {};
    headers.forEach((header, index) => {
      cotizacion[header] = cotizacionRow[index] || '';
    });

    // Buscar soportes
    if (soportes.length > 0) {
      const soporteHeaders = soportes[0];
      const soportesDatos = soportes.slice(1);
      
      cotizacion.soportes = soportesDatos
        .filter(row => row[1] === id) // ID_Cotizacion_Master
        .map(row => {
          const soporte = {};
          soporteHeaders.forEach((header, index) => {
            soporte[header] = row[index] || '';
          });
          return soporte;
        });
    }

    res.json(cotizacion);

  } catch (error) {
    console.error('Error obteniendo cotización:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor al obtener cotización' 
    });
  }
});

// PUT /api/cotizaciones/:id - Actualizar cotización
router.put('/cotizaciones/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const actualizaciones = req.body;
    
    // Obtener cotizaciones actuales
    const cotizaciones = await getFromSheet('Cotizaciones_Master');
    
    if (cotizaciones.length === 0) {
      return res.status(404).json({ error: 'Cotización no encontrada' });
    }

    const headers = cotizaciones[0];
    const datos = cotizaciones.slice(1);
    
    const rowIndex = datos.findIndex(row => row[0] === id);
    
    if (rowIndex === -1) {
      return res.status(404).json({ error: 'Cotización no encontrada' });
    }

    // Actualizar los campos proporcionados
    const updatedRow = [...datos[rowIndex]];
    
    Object.keys(actualizaciones).forEach(key => {
      const headerIndex = headers.indexOf(key);
      if (headerIndex !== -1) {
        updatedRow[headerIndex] = actualizaciones[key];
      }
    });

    // Actualizar fecha de modificación
    const fechaModIndex = headers.indexOf('Fecha_Modificacion');
    if (fechaModIndex !== -1) {
      updatedRow[fechaModIndex] = new Date().toISOString();
    }

    // Actualizar en Google Sheets
    const range = `A${rowIndex + 2}:${String.fromCharCode(65 + headers.length - 1)}${rowIndex + 2}`;
    await updateSheet('Cotizaciones_Master', range, [updatedRow]);

    res.json({
      success: true,
      message: 'Cotización actualizada exitosamente'
    });

  } catch (error) {
    console.error('Error actualizando cotización:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor al actualizar cotización' 
    });
  }
});

// DELETE /api/cotizaciones/:id - Eliminar/desactivar cotización
router.delete('/cotizaciones/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Marcar como inactiva en lugar de eliminar
    await router.handle({
      method: 'PUT',
      params: { id },
      body: { Estado: 'Eliminada' }
    }, res);

  } catch (error) {
    console.error('Error eliminando cotización:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor al eliminar cotización' 
    });
  }
});

// GET /api/configuracion - Obtener configuraciones
router.get('/configuracion', async (req, res) => {
  try {
    const configuraciones = await getFromSheet('Configuracion');
    
    if (configuraciones.length === 0) {
      return res.json({});
    }

    const config = {};
    configuraciones.slice(1).forEach(row => {
      config[row[0]] = row[1];
    });

    res.json(config);

  } catch (error) {
    console.error('Error obteniendo configuración:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor al obtener configuración' 
    });
  }
});

// ===== ENDPOINTS ADICIONALES PARA ADMIN PANEL =====

// Proveedores - Gestión completa
router.get('/admin/proveedores', async (req, res) => {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: process.env.GOOGLE_SHEETS_ID,
      range: 'Proveedores!A:H',
    });

    const rows = response.data.values;
    if (!rows || rows.length <= 1) {
      return res.json([]);
    }

    const proveedores = rows.slice(1).filter(row => row[0]).map((row, index) => ({
      id: index + 1,
      proveedor: row[0] || '',
      contacto: row[1] || '',
      telefono: row[2] || '',
      email: row[3] || '',
      ciudad: row[4] || '',
      especialidad: row[5] || '',
      color: row[6] || '#3498db',
      fechaRegistro: row[7] || new Date().toISOString()
    }));

    res.json(proveedores);
  } catch (error) {
    console.error('Error obteniendo proveedores:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

router.post('/admin/proveedores', async (req, res) => {
  try {
    const { proveedor, contacto, telefono, email, ciudad, especialidad, color } = req.body;

    if (!proveedor) {
      return res.status(400).json({ error: 'El nombre del proveedor es requerido' });
    }

    const values = [
      [proveedor, contacto || '', telefono || '', email || '', ciudad || '', especialidad || '', color || '#3498db', new Date().toISOString()]
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId: process.env.GOOGLE_SHEETS_ID,
      range: 'Proveedores!A:H',
      valueInputOption: 'USER_ENTERED',
      requestBody: { values }
    });

    res.json({ 
      success: true, 
      message: 'Proveedor agregado exitosamente'
    });
  } catch (error) {
    console.error('Error agregando proveedor:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

router.put('/admin/proveedores/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { proveedor, contacto, telefono, email, ciudad, especialidad, color } = req.body;

    if (!proveedor) {
      return res.status(400).json({ error: 'El nombre del proveedor es requerido' });
    }

    const values = [
      [proveedor, contacto || '', telefono || '', email || '', ciudad || '', especialidad || '', color || '#3498db', new Date().toISOString()]
    ];

    const range = `Proveedores!A${id + 1}:H${id + 1}`;

    await sheets.spreadsheets.values.update({
      spreadsheetId: process.env.GOOGLE_SHEETS_ID,
      range: range,
      valueInputOption: 'USER_ENTERED',
      requestBody: { values }
    });

    res.json({ 
      success: true, 
      message: 'Proveedor actualizado exitosamente'
    });
  } catch (error) {
    console.error('Error actualizando proveedor:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

router.delete('/admin/proveedores/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    // Para "eliminar" una fila, la marcamos como vacía
    const values = [['', '', '', '', '', '', '', '']];
    const range = `Proveedores!A${id + 1}:H${id + 1}`;

    await sheets.spreadsheets.values.update({
      spreadsheetId: process.env.GOOGLE_SHEETS_ID,
      range: range,
      valueInputOption: 'USER_ENTERED',
      requestBody: { values }
    });

    res.json({ 
      success: true, 
      message: 'Proveedor eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error eliminando proveedor:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Directorio - Gestión completa
router.get('/admin/directorio', async (req, res) => {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: process.env.GOOGLE_SHEETS_ID,
      range: 'Directorio!A:H',
    });

    const rows = response.data.values;
    if (!rows || rows.length <= 1) {
      return res.json([]);
    }

    const directorio = rows.slice(1).filter(row => row[0]).map((row, index) => ({
      id: index + 1,
      proveedor: row[0] || '',
      marca: row[1] || '',
      modelo: row[2] || '',
      pieza: row[3] || '',
      precio: parseFloat(row[4]) || 0,
      tiempoEntrega: parseInt(row[5]) || 7,
      disponibilidad: row[6] || 'Disponible',
      fechaActualizacion: row[7] || new Date().toISOString()
    }));

    res.json(directorio);
  } catch (error) {
    console.error('Error obteniendo directorio:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

router.get('/admin/directorio/buscar', async (req, res) => {
  try {
    const { marca, modelo, pieza } = req.query;

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: process.env.GOOGLE_SHEETS_ID,
      range: 'Directorio!A:H',
    });

    const rows = response.data.values;
    if (!rows || rows.length <= 1) {
      return res.json([]);
    }

    const directorio = rows.slice(1)
      .filter(row => row[0])
      .map((row, index) => ({
        id: index + 1,
        proveedor: row[0] || '',
        marca: row[1] || '',
        modelo: row[2] || '',
        pieza: row[3] || '',
        precio: parseFloat(row[4]) || 0,
        tiempoEntrega: parseInt(row[5]) || 7,
        disponibilidad: row[6] || 'Disponible',
        fechaActualizacion: row[7] || new Date().toISOString()
      }))
      .filter(item => {
        const marcaMatch = !marca || item.marca.toLowerCase().includes(marca.toLowerCase());
        const modeloMatch = !modelo || item.modelo.toLowerCase().includes(modelo.toLowerCase());
        const piezaMatch = !pieza || item.pieza.toLowerCase().includes(pieza.toLowerCase());
        return marcaMatch && modeloMatch && piezaMatch && item.precio > 0;
      });

    // Agregar colores de proveedores
    const proveedoresResponse = await sheets.spreadsheets.values.get({
      spreadsheetId: process.env.GOOGLE_SHEETS_ID,
      range: 'Proveedores!A:H',
    });

    const proveedoresData = {};
    if (proveedoresResponse.data.values && proveedoresResponse.data.values.length > 1) {
      proveedoresResponse.data.values.slice(1).forEach(row => {
        if (row[0]) {
          proveedoresData[row[0]] = {
            color: row[6] || '#3498db',
            telefono: row[2] || '',
            ciudad: row[4] || ''
          };
        }
      });
    }

    const directorioConColores = directorio.map(item => ({
      ...item,
      color: proveedoresData[item.proveedor]?.color || '#3498db',
      telefono: proveedoresData[item.proveedor]?.telefono || '',
      ciudad: proveedoresData[item.proveedor]?.ciudad || '',
      fechaUltimoDirectorio: item.fechaActualizacion
    }));

    res.json(directorioConColores);
  } catch (error) {
    console.error('Error buscando en directorio:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Datos históricos
router.get('/historicos', async (req, res) => {
  try {
    const { marca, modelo, pieza } = req.query;

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: process.env.GOOGLE_SHEETS_ID,
      range: 'Cotizaciones_Master!A:K',
    });

    const rows = response.data.values;
    if (!rows || rows.length <= 1) {
      return res.json([]);
    }

    // Filtrar últimos 8 meses de datos históricos
    const hace8Meses = new Date();
    hace8Meses.setMonth(hace8Meses.getMonth() - 8);

    const historicos = rows.slice(1)
      .filter(row => row[1] && row[2] && row[3] && row[4] && row[8])
      .map(row => ({
        fecha: row[1] ? new Date(row[1]).toISOString() : new Date().toISOString(),
        marca: row[2] || '',
        modelo: row[3] || '',
        pieza: row[4] || '',
        precio: parseFloat(row[8]) || 0,
        proveedor: row[9] || '',
        cliente: row[10] || ''
      }))
      .filter(item => {
        const fecha = new Date(item.fecha);
        const marcaMatch = !marca || item.marca.toLowerCase().includes(marca.toLowerCase());
        const modeloMatch = !modelo || item.modelo.toLowerCase().includes(modelo.toLowerCase());
        const piezaMatch = !pieza || item.pieza.toLowerCase().includes(pieza.toLowerCase());
        return fecha >= hace8Meses && marcaMatch && modeloMatch && piezaMatch && item.precio > 0;
      });

    res.json(historicos);
  } catch (error) {
    console.error('Error obteniendo datos históricos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Importación de datos
router.post('/admin/proveedores/importar', async (req, res) => {
  try {
    const { datos } = req.body;

    if (!datos || !Array.isArray(datos) || datos.length === 0) {
      return res.status(400).json({ error: 'No se enviaron datos válidos para importar' });
    }

    const values = datos.map(item => [
      item.proveedor || '',
      item.contacto || '',
      item.telefono || '',
      item.email || '',
      item.ciudad || '',
      item.especialidad || '',
      item.color || '#3498db',
      new Date().toISOString()
    ]);

    await sheets.spreadsheets.values.append({
      spreadsheetId: process.env.GOOGLE_SHEETS_ID,
      range: 'Proveedores!A:H',
      valueInputOption: 'USER_ENTERED',
      requestBody: { values }
    });

    res.json({ 
      success: true, 
      procesados: datos.length,
      message: `${datos.length} proveedores importados exitosamente`
    });
  } catch (error) {
    console.error('Error importando proveedores:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

router.post('/admin/directorio/importar', async (req, res) => {
  try {
    const { datos } = req.body;

    if (!datos || !Array.isArray(datos) || datos.length === 0) {
      return res.status(400).json({ error: 'No se enviaron datos válidos para importar' });
    }

    const values = datos.map(item => [
      item.proveedor || '',
      item.marca || '',
      item.modelo || '',
      item.pieza || '',
      item.precio || 0,
      item.tiempoEntrega || 7,
      item.disponibilidad || 'Disponible',
      new Date().toISOString()
    ]);

    await sheets.spreadsheets.values.append({
      spreadsheetId: process.env.GOOGLE_SHEETS_ID,
      range: 'Directorio!A:H',
      valueInputOption: 'USER_ENTERED',
      requestBody: { values }
    });

    res.json({ 
      success: true, 
      procesados: datos.length,
      message: `${datos.length} entradas de directorio importadas exitosamente`
    });
  } catch (error) {
    console.error('Error importando directorio:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

router.post('/admin/historicos/importar', async (req, res) => {
  try {
    const { datos } = req.body;

    if (!datos || !Array.isArray(datos) || datos.length === 0) {
      return res.status(400).json({ error: 'No se enviaron datos válidos para importar' });
    }

    const values = datos.map(item => [
      `HIST-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // ID único
      item.fecha || new Date().toISOString(),
      item.marca || '',
      item.modelo || '',
      item.pieza || '',
      '', // cantidad
      '', // cotizacion
      '', // tiempo entrega  
      item.precio || 0,
      item.proveedor || '',
      item.cliente || ''
    ]);

    await sheets.spreadsheets.values.append({
      spreadsheetId: process.env.GOOGLE_SHEETS_ID,
      range: 'Cotizaciones_Master!A:K',
      valueInputOption: 'USER_ENTERED',
      requestBody: { values }
    });

    res.json({ 
      success: true, 
      procesados: datos.length,
      message: `${datos.length} registros históricos importados exitosamente`
    });
  } catch (error) {
    console.error('Error importando históricos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Configuración - Gestión completa
router.post('/admin/configuracion', async (req, res) => {
  try {
    const config = req.body;

    // Preparar datos para Google Sheets
    const values = Object.entries(config).map(([key, value]) => [key, value.toString()]);

    // Limpiar hoja de configuración (excepto encabezados)
    await sheets.spreadsheets.values.clear({
      spreadsheetId: process.env.GOOGLE_SHEETS_ID,
      range: 'Configuracion!A2:B',
    });

    // Insertar nueva configuración
    if (values.length > 0) {
      await sheets.spreadsheets.values.append({
        spreadsheetId: process.env.GOOGLE_SHEETS_ID,
        range: 'Configuracion!A:B',
        valueInputOption: 'USER_ENTERED',
        requestBody: { values }
      });
    }

    res.json({ 
      success: true, 
      message: 'Configuración guardada exitosamente'
    });
  } catch (error) {
    console.error('Error guardando configuración:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Endpoint para importar desde Google Sheets
router.post('/admin/importar-sheets', async (req, res) => {
  try {
    const { tipo, sheetId, rango } = req.body;
    
    if (!tipo || !sheetId) {
      return res.status(400).json({ error: 'Tipo y sheetId son requeridos' });
    }
    
    // Importar datos desde Google Sheets
    const auth = new google.auth.GoogleAuth({
      keyFile: path.resolve(__dirname, '../credentials.json'),
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    
    const sheets = google.sheets({ version: 'v4', auth });
    
    // Leer datos desde la hoja externa
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: rango,
    });
    
    const valores = response.data.values;
    if (!valores || valores.length < 2) {
      return res.status(400).json({ error: 'No se encontraron datos en la hoja especificada' });
    }
    
    // Procesar encabezados y datos
    const encabezados = valores[0].map(h => h.toLowerCase().trim());
    const filasDatos = valores.slice(1);

    // Determinar qué hoja usar para guardar los datos importados
    let targetSheetName;
    if (tipo === 'proveedores') {
      targetSheetName = 'Proveedores';
    } else if (tipo === 'directorio') {
      targetSheetName = 'Directorio';
    } else if (tipo === 'historicos') {
      targetSheetName = 'Busquedas_Realizadas';
    } else {
      return res.status(400).json({ error: 'Tipo de datos no válido' });
    }
    
    // Procesar y validar datos según el tipo
    const datosValidados = filasDatos.map(fila => {
      const objeto = {};
      encabezados.forEach((encabezado, index) => {
        objeto[encabezado] = fila[index] || '';
      });
      
      // Agregar timestamp
      objeto.fechaImportacion = new Date().toISOString();
      
      return Object.values(objeto);
    });
    
    // Obtener encabezados de la hoja destino
    const targetSpreadsheetId = process.env.GOOGLE_SHEET_ID;
    const targetHeaders = await sheets.spreadsheets.values.get({
      spreadsheetId: targetSpreadsheetId,
      range: `${targetSheetName}!1:1`,
    });
    
    // Agregar datos a la hoja destino
    await sheets.spreadsheets.values.append({
      spreadsheetId: targetSpreadsheetId,
      range: `${targetSheetName}!A:A`,
      valueInputOption: 'RAW',
      requestBody: {
        values: datosValidados
      }
    });
    
    res.json({ 
      procesados: datosValidados.length,
      mensaje: `${datosValidados.length} registros importados exitosamente desde Google Sheets`
    });
    
  } catch (error) {
    console.error('Error en importación desde Sheets:', error);
    res.status(500).json({ error: 'Error interno del servidor en importación desde Sheets' });
  }
});

// Guardar consulta en la base de datos
router.post('/consultas', async (req, res) => {
  try {
    const { cotizacionId, accion, timestamp } = req.body;
    const auth = await getAuth();
    const sheets = google.sheets({ version: 'v4', auth });
    
    // Agregar nueva fila a la hoja de consultas
    const values = [
      [cotizacionId, accion, timestamp || new Date().toISOString()]
    ];
    
    await sheets.spreadsheets.values.append({
      spreadsheetId: DATABASE_SPREADSHEET_ID,
      range: CONSULTAS_RANGE,
      valueInputOption: 'USER_ENTERED',
      resource: { values }
    });
    
    res.json({ success: true, message: 'Consulta guardada' });
  } catch (error) {
    console.error('Error guardando consulta:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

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
      return res.json([]);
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
    res.status(500).json({ error: 'Error interno del servidor' });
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
      return res.status(404).json({ error: 'No se encontraron datos' });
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
      console.log('❌ Cotización no encontrada');
      return res.status(404).json({ error: 'Cotización no encontrada' });
    }
    
    console.log('✅ Cotización encontrada:', cotizacion[0]);
    
    // Registrar la consulta en la base de datos
    try {
      const values = [
        [cotizacionId, 'busqueda', new Date().toISOString(), 'Sistema Web']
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
    
    res.json(cotizacion);
  } catch (error) {
    console.error('❌ Error obteniendo cotización:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;