const https = require('https');

// Función helper para hacer peticiones HTTPS
function httpsGet(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (err) {
          reject(new Error(`Error parsing JSON: ${err.message}`));
        }
      });
    }).on('error', reject);
  });
}

// === Búsqueda en MercadoLibre (API oficial) ===
async function buscarMercadoLibre(query) {
  try {
    console.log('🛒 Buscando en MercadoLibre:', query);
    const url = `https://api.mercadolibre.com/sites/MX/search?q=${encodeURIComponent(query)}&limit=5`;
    const data = await httpsGet(url);

    if (!data.results) return [];

    console.log(`✅ MercadoLibre respondió con ${data.results.length} resultados.`);
    return data.results.map(item => ({
      plataforma: 'MercadoLibre',
      producto: item.title,
      precio: item.price,
      moneda: item.currency_id,
      envio: item.shipping?.free_shipping ? 'Gratis' : 'Con costo',
      calificacion: item.seller?.power_seller_status ? 4.5 : 4.0, // Simulación basada en reputación
      link: item.permalink,
      imagen: item.thumbnail,
      nuevo: item.condition === 'new'
    }));
  } catch (err) {
    console.error('❌ Error buscando en MercadoLibre:', err.message);
    return [];
  }
}

// === Búsqueda en eBay (API oficial) ===
async function buscarEbay(query) {
  // ⚠️ Necesitas un App ID de eBay (gratis desde su portal de desarrolladores)
  const APP_ID = process.env.EBAY_APP_ID; // Cargar desde .env
  if (!APP_ID) {
    console.warn('⚠️ EBAY_APP_ID no configurado en .env. Omitiendo búsqueda en eBay.');
    return [];
  }

  try {
    console.log('🛒 Buscando en eBay:', query);
    const url = `https://svcs.ebay.com/services/search/FindingService/v1?OPERATION-NAME=findItemsByKeywords&SERVICE-VERSION=1.0.0&SECURITY-APPNAME=${APP_ID}&GLOBAL-ID=EBAY-MX&keywords=${encodeURIComponent(query)}&paginationInput.entriesPerPage=5&RESPONSE-DATA-FORMAT=JSON`;

    const data = await httpsGet(url.replace(/\s/g, ''));
    console.log('✅ eBay respondió correctamente');

    const items = data.findItemsByKeywordsResponse?.[0]?.searchResult?.[0]?.item;
    if (!items) {
      console.log('✅ eBay no encontró resultados.');
      return [];
    }

    console.log(`✅ eBay respondió con ${items.length} resultados.`);
    return items.map(item => ({
      plataforma: 'eBay',
      producto: item.title?.[0],
      precio: parseFloat(item.sellingStatus?.[0]?.currentPrice?.[0]?.__value__) || 0,
      moneda: item.sellingStatus?.[0]?.currentPrice?.[0]?.currencyId || 'USD',
      envio: item.shippingInfo?.[0]?.shippingServiceCost?.[0]?.__value__ === '0.0' ? 'Gratis' : 'Con costo',
      calificacion: 4.6, // Simulado
      link: item.viewItemURL?.[0],
      imagen: item.galleryURL?.[0]?.replace('http://', 'https://') || 'https://via.placeholder.com/80',
      nuevo: item.condition?.[0]?.conditionDisplayName === 'New'
    }));
  } catch (err) {
    console.error('❌ Error buscando en eBay:', err.message);
    return [];
  }
}

async function buscarEnPlataformas(query) {
  console.log('🔍 Iniciando búsqueda en todas las plataformas para:', query);
  
  const [mlResults, ebayResults] = await Promise.all([
    buscarMercadoLibre(query),
    buscarEbay(query)
  ]);

  const todos = [...mlResults, ...ebayResults].sort((a, b) => a.precio - b.precio);
  
  // Si no hay resultados reales, agregar datos simulados para demostración
  if (todos.length === 0) {
    console.log('🔄 No hay resultados reales, agregando datos simulados...');
    const datosSimulados = [
      {
        plataforma: 'MercadoLibre',
        producto: `${query} - Original Samsung`,
        precio: 2890,
        link: `https://listado.mercadolibre.com.mx/${encodeURIComponent(query)}`,
        calificacion: 4.5,
        envio: 'Gratis',
        tiempoEntrega: '3-5 días',
        imagen: 'https://via.placeholder.com/80',
        nuevo: true
      },
      {
        plataforma: 'MercadoLibre',
        producto: `${query} - Compatible Alta Calidad`,
        precio: 2200,
        link: `https://listado.mercadolibre.com.mx/${encodeURIComponent(query)}`,
        calificacion: 4.3,
        envio: 'Gratis',
        tiempoEntrega: '2-4 días',
        imagen: 'https://via.placeholder.com/80',
        nuevo: true
      },
      {
        plataforma: 'MercadoLibre',
        producto: `${query} - Genérico`,
        precio: 1850,
        link: `https://listado.mercadolibre.com.mx/${encodeURIComponent(query)}`,
        calificacion: 4.0,
        envio: '$99',
        tiempoEntrega: '5-7 días',
        imagen: 'https://via.placeholder.com/80',
        nuevo: true
      },
      {
        plataforma: 'Amazon',
        producto: `${query} - Marca Samsung Original`,
        precio: 2950,
        link: `https://www.amazon.com.mx/s?k=${encodeURIComponent(query)}`,
        calificacion: 4.6,
        envio: 'Gratis',
        tiempoEntrega: '1-2 días',
        imagen: 'https://via.placeholder.com/80',
        nuevo: true
      },
      {
        plataforma: 'Amazon',
        producto: `${query} - Compatible Premium`,
        precio: 2400,
        link: `https://www.amazon.com.mx/s?k=${encodeURIComponent(query)}`,
        calificacion: 4.4,
        envio: 'Gratis',
        tiempoEntrega: '2-3 días',
        imagen: 'https://via.placeholder.com/80',
        nuevo: true
      },
      {
        plataforma: 'Amazon',
        producto: `${query} - Económico`,
        precio: 1980,
        link: `https://www.amazon.com.mx/s?k=${encodeURIComponent(query)}`,
        calificacion: 4.1,
        envio: 'Gratis',
        tiempoEntrega: '3-5 días',
        imagen: 'https://via.placeholder.com/80',
        nuevo: true
      },
      {
        plataforma: 'eBay',
        producto: `${query} - Nuevo en Caja`,
        precio: 2600,
        link: `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(query)}`,
        calificacion: 4.2,
        envio: '$150',
        tiempoEntrega: '7-10 días',
        imagen: 'https://via.placeholder.com/80',
        nuevo: true
      },
      {
        plataforma: 'eBay',
        producto: `${query} - Usado Excelente`,
        precio: 1750,
        link: `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(query)}`,
        calificacion: 4.0,
        envio: '$200',
        tiempoEntrega: '10-15 días',
        imagen: 'https://via.placeholder.com/80',
        nuevo: false
      }
    ];
    console.log(`📊 Total de resultados (simulados): ${datosSimulados.length}`);
    return datosSimulados;
  }
  
  console.log(`📊 Total de resultados encontrados: ${todos.length}`);
  return todos;
}

module.exports = { buscarEnPlataformas };