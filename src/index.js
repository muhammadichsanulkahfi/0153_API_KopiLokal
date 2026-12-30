
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const swaggerJSDoc = require('swagger-jsdoc');

const db = require('./config/sequelize');
const apiRoutes = require('./routes/v1');
const { notFound, errorHandler } = require('./middlewares/error.middleware');

const app = express();

app.use(cors());
app.use(express.json());

// Konfigurasi Swagger
const swaggerPaths = [
  path.join(__dirname, 'routes', 'v1', '*.js'),
  path.join(__dirname, 'routes', 'v1', '**', '*.js')
].map(filePath => filePath.replace(/\\/g, '/'));

const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'KopiLokal API',
      version: '1.0.0',
      description: 'Dokumentasi REST API KopiLokal'
    },
    servers: [
      {
        url: '/api/v1',
        description: 'KopiLokal API'
      }
    ]
  },
  apis: swaggerPaths
});

console.log('Lokasi Swagger:', swaggerPaths);
console.log('Endpoint Swagger:', Object.keys(swaggerSpec.paths || {}));

// Dokumentasi Swagger JSON
app.get('/api-docs.json', (req, res) => {
  res.json(swaggerSpec);
});

// Dokumentasi Swagger UI untuk Vercel
app.get('/api-docs', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>KopiLokal API Documentation</title>

      <link rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css">

      <style>
        body {
          margin: 0;
          background: #f7f0e5;
        }

        .topbar {
          display: none;
        }

        .swagger-ui .info .title {
          color: #5d3825;
        }
      </style>
    </head>

    <body>
      <div id="swagger-ui"></div>

      <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js"></script>

      <script>
        window.onload = function () {
          SwaggerUIBundle({
            url: '/api-docs.json',
            dom_id: '#swagger-ui',
            deepLinking: true,
            presets: [
              SwaggerUIBundle.presets.apis,
              SwaggerUIBundle.SwaggerUIStandalonePreset
            ],
            layout: 'StandaloneLayout'
          });
        };
      </script>
    </body>
    </html>
  `);
});

// Health check
app.get('/health', async (req, res, next) => {
  try {
    await db.authenticate();

    res.json({
      status: 'ok',
      message: 'KopiLokal API dan database terhubung.'
    });
  } catch (err) {
    next(err);
  }
});

// Halaman utama API
app.get('/', (req, res) => {
  res.json({
    message: 'Selamat datang di KopiLokal API',
    status: 'OK',
    documentation: '/api-docs',
    health: '/health'
  });
});

// API routes
app.use('/api/v1', apiRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT || 5000);

// Jalankan server lokal
async function startServer() {
  try {
    await db.authenticate();

    console.log('Database PostgreSQL berhasil terhubung.');

    app.listen(PORT, () => {
      console.log(`KopiLokal API berjalan di http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Koneksi database gagal:', err.message);
    process.exit(1);
  }
}

// Jalankan server lokal jika bukan di Vercel
if (!process.env.VERCEL) {
  startServer();
}

// Export aplikasi untuk Vercel
module.exports = app;
