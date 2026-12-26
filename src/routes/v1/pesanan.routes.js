
const router = require('express').Router();
const c = require('../../controllers/pesanan.controller');
const { authenticateToken, requireAdmin } = require('../../middlewares/auth.middleware');

/**
 * @swagger
 * tags:
 *   name: Pesanan
 *   description: Pengelolaan pesanan kopi
 *
 * components:
 *   schemas:
 *     PesananInput:
 *       type: object
 *       properties:
 *         coffeeId:
 *           type: integer
 *           example: 1
 *         jumlah:
 *           type: integer
 *           example: 2
 */

/**
 * @swagger
 * /pesanan:
 *   post:
 *     summary: Membuat pesanan baru
 *     tags: [Pesanan]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PesananInput'
 *     responses:
 *       201:
 *         description: Pesanan berhasil dibuat
 *       401:
 *         description: Belum login
 */
router.post('/', authenticateToken, c.create);

/**
 * @swagger
 * /pesanan/me:
 *   get:
 *     summary: Mengambil pesanan milik pengguna
 *     tags: [Pesanan]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Berhasil mengambil daftar pesanan
 *       401:
 *         description: Belum login
 */
router.get('/me', authenticateToken, c.getMine);

/**
 * @swagger
 * /pesanan/{id}/status:
 *   patch:
 *     summary: Mengubah status pesanan
 *     tags: [Pesanan]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID pesanan
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 example: selesai
 *     responses:
 *       200:
 *         description: Status pesanan berhasil diubah
 *       403:
 *         description: Khusus admin
 *       404:
 *         description: Pesanan tidak ditemukan
 */
router.patch('/:id/status', authenticateToken, requireAdmin, c.updateStatus);

module.exports = router;
