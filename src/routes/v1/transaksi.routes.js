
const router = require('express').Router();
const c = require('../../controllers/transaksi.controller');
const { authenticateToken, requireAdmin } = require('../../middlewares/auth.middleware');

/**
 * @swagger
 * tags:
 *   - name: Transaksi
 *     description: Pengelolaan transaksi kopi
 *
 * components:
 *   schemas:
 *     TransaksiInput:
 *       type: object
 *       required:
 *         - pesananId
 *         - metodePembayaran
 *       properties:
 *         pesananId:
 *           type: integer
 *           example: 1
 *         metodePembayaran:
 *           type: string
 *           example: transfer
 *     TransaksiStatusInput:
 *       type: object
 *       required:
 *         - status
 *       properties:
 *         status:
 *           type: string
 *           example: berhasil
 */

/**
 * @swagger
 * /transaksi:
 *   post:
 *     summary: Membuat transaksi baru
 *     tags: [Transaksi]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TransaksiInput'
 *     responses:
 *       201:
 *         description: Transaksi berhasil dibuat
 *       401:
 *         description: Belum login
 */
router.post('/', authenticateToken, c.create);

/**
 * @swagger
 * /transaksi/me:
 *   get:
 *     summary: Mengambil transaksi milik pengguna
 *     tags: [Transaksi]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Berhasil mengambil daftar transaksi
 *       401:
 *         description: Belum login
 */
router.get('/me', authenticateToken, c.getMine);

/**
 * @swagger
 * /transaksi/{id}/status:
 *   patch:
 *     summary: Mengubah status transaksi
 *     tags: [Transaksi]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID transaksi
 *         schema:
 *           type: integer
 *           example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TransaksiStatusInput'
 *     responses:
 *       200:
 *         description: Status transaksi berhasil diubah
 *       403:
 *         description: Khusus admin
 *       404:
 *         description: Transaksi tidak ditemukan
 */
router.patch('/:id/status', authenticateToken, requireAdmin, c.updateStatus);

module.exports = router;
