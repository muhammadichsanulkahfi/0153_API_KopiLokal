require('dotenv').config();

const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJSDoc = require('swagger-jsdoc');

const db = require('./config/sequelize');
const apiRoutes = require('./routes/v1');
const { notFound, errorHandler } = require('./middlewares/error.middleware');

const app = express();

app.use(cors());
app.use(express.json());

// Konfigurasi Swagger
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
  apis: ['./src/routes/v1/*.js']
});

// Dokumentasi API
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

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

app.use('/api/v1', apiRoutes);
app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT || 5000);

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