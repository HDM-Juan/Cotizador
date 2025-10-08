const request = require('supertest');
const express = require('express');
const cors = require('cors');
const { google } = require('googleapis');
const apiRouter = require('./api');

// Mock the ecommerce module to avoid actual API calls during tests
jest.mock('../ecommerce', () => ({
  buscarEnPlataformas: jest.fn(),
}));
const { buscarEnPlataformas } = require('../ecommerce');

// Mock Google Sheets API
jest.mock('googleapis', () => {
  const mockGet = jest.fn();
  const mockSheets = {
    spreadsheets: {
      values: {
        get: jest.fn(),
        append: jest.fn(),
      },
    },
  };
  return { google: { sheets: jest.fn(() => mockSheets), auth: { GoogleAuth: jest.fn() } } };
});

const sheets = google.sheets();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api', apiRouter);

describe('API Endpoints', () => {
  it('GET /api/precios should return prices for a product', async () => {
    const mockData = [{ plataforma: 'MercadoLibre', producto: 'iPhone', precio: 20000 }];
    buscarEnPlataformas.mockResolvedValue(mockData);

    const response = await request(app)
      .get('/api/precios?producto=iPhone')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body).toEqual(mockData);
    expect(buscarEnPlataformas).toHaveBeenCalledWith('iPhone');
  });

  it('GET /api/buscar should return cotizacion data from sheets', async () => {
    const mockSheetData = {
      data: {
        values: [
          ['ID_Cotización', 'Marca', 'Modelo', 'Pieza'],
          ['COT-001', 'Apple', 'iPhone 13', 'Pantalla'],
        ],
      },
    };
    sheets.spreadsheets.values.get.mockResolvedValue(mockSheetData);

    const response = await request(app)
      .get('/api/buscar?cotizacion=COT-001')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body.cotizacion.Marca).toBe('Apple');
    expect(sheets.spreadsheets.values.get).toHaveBeenCalledWith({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      range: "'Cotización'!A:Z",
    });
  });
});