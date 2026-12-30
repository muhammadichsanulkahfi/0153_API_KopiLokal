
const router = require('express').Router();
const c = require('../../controllers/coffee.controller');
const {
  authenticateToken,
  requireAdmin
} = require('../../middlewares/auth.middleware');

/**
 * @swagger
 * tags:
 *   - name: Coffee
 *     description: Pengelolaan data coffee
 *
 * components:
 *   schemas:
 *     CoffeeInput:
 *       type: object
 *       required:
 *         - nama
 *         - kategori_id
 *         - harga
 *         - deskripsi
 *         - stok
 *       properties:
 *         nama:
 *           type: string
 *           example: Kopi Susu Gula Aren
 *         kategori_id:
 *           type: integer
 *           example: 1
 *         harga:
 *           type: number
 *           example: 20000
 *         deskripsi:
 *           type: string
 *           example: Kopi susu dengan gula aren
 *         stok:
 *           type: integer
 *           example: 23
 *         gambar:
 *           type: string
 *           nullable: true
 *           example: https://example.com/kopi-susu.jpg
 */

/**
 * @swagger
 * /coffee:
 *   get:
 *     summary: Menampilkan semua coffee atau mencari berdasarkan nama
 *     tags: [Coffee]
 *     parameters:
 *       - in: query
 *         name: search
 *         required: false
 *         schema:
 *           type: string
 *           example: Kopi Susu
 *     responses:
 *       200:
 *         description: Daftar coffee berhasil ditampilkan
 */
router.get('/', c.getAll);

/**
 * @swagger
 * /coffee/{id}:
 *   get:
 *     summary: Menampilkan detail coffee
 *     tags: [Coffee]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Detail coffee berhasil ditampilkan
 *       404:
 *         description: Coffee tidak ditemukan
 */
router.get('/:id', c.getOne);

/**
 * @swagger
 * /coffee:
 *   post:
 *     summary: Menambahkan coffee
 *     tags: [Coffee]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CoffeeInput'
 *     responses:
 *       201:
 *         description: Coffee berhasil ditambahkan
 *       401:
 *         description: Belum terautentikasi
 *       403:
 *         description: Akses khusus admin
 */
router.post('/', authenticateToken, requireAdmin, c.create);

/**
 * @swagger
 * /coffee/{id}:
 *   put:
 *     summary: Mengubah data coffee
 *     tags: [Coffee]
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
 *             $ref: '#/components/schemas/CoffeeInput'
 *     responses:
 *       200:
 *         description: Coffee berhasil diperbarui
 *       404:
 *         description: Coffee tidak ditemukan
 */
router.put('/:id', authenticateToken, requireAdmin, c.update);

/**
 * @swagger
 * /coffee/{id}:
 *   delete:
 *     summary: Menghapus coffee
 *     tags: [Coffee]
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
 *         description: Coffee berhasil dihapus
 *       404:
 *         description: Coffee tidak ditemukan
 */
router.delete('/:id', authenticateToken, requireAdmin, c.remove);

module.exports = router;
