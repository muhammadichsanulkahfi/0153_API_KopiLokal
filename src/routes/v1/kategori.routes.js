
const router = require('express').Router();
const c = require('../../controllers/kategori.controller');
const { authenticateToken, requireAdmin } = require('../../middlewares/auth.middleware');

/**
 * @swagger
 * tags:
 *   - name: Kategori
 *     description: Pengelolaan kategori kopi
 *
 * components:
 *   schemas:
 *     KategoriInput:
 *       type: object
 *       required:
 *         - nama
 *       properties:
 *         nama:
 *           type: string
 *           example: Kopi Arabika
 */

/**
 * @swagger
 * /kategori:
 *   get:
 *     summary: Mengambil semua kategori
 *     tags: [Kategori]
 *     responses:
 *       200:
 *         description: Berhasil mengambil data kategori
 */
router.get('/', c.getAll);

/**
 * @swagger
 * /kategori:
 *   post:
 *     summary: Menambahkan kategori baru
 *     tags: [Kategori]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/KategoriInput'
 *     responses:
 *       201:
 *         description: Kategori berhasil ditambahkan
 *       401:
 *         description: Tidak memiliki akses
 *       403:
 *         description: Khusus admin
 */
router.post('/', authenticateToken, requireAdmin, c.create);

/**
 * @swagger
 * /kategori/{id}:
 *   put:
 *     summary: Mengubah kategori
 *     tags: [Kategori]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/KategoriInput'
 *     responses:
 *       200:
 *         description: Kategori berhasil diubah
 *       404:
 *         description: Kategori tidak ditemukan
 */
router.put('/:id', authenticateToken, requireAdmin, c.update);

/**
 * @swagger
 * /kategori/{id}:
 *   delete:
 *     summary: Menghapus kategori
 *     tags: [Kategori]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Kategori berhasil dihapus
 *       404:
 *         description: Kategori tidak ditemukan
 */
router.delete('/:id', authenticateToken, requireAdmin, c.remove);

module.exports = router;
