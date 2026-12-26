const { QueryTypes } = require("sequelize");
const db = require("../config/sequelize");

// GET ALL + SEARCH
exports.getAll = async (req, res, next) => {
  try {
    const search = String(req.query.search || "").trim();

    const rows = await db.query(
      `SELECT c.*, k.nama_kategori
       FROM coffee c
       JOIN kategori k ON c.kategori_id = k.id
       WHERE c.nama ILIKE :search
       ORDER BY c.id DESC`,
      {
        replacements: { search: `%${search}%` },
        type: QueryTypes.SELECT
      }
    );

    res.json(rows);
  } catch (error) {
    next(error);
  }
};

// GET ONE
exports.getOne = async (req, res, next) => {
  try {
    const { id } = req.params;

    const rows = await db.query(
      `SELECT c.*, k.nama_kategori
       FROM coffee c
       JOIN kategori k ON c.kategori_id = k.id
       WHERE c.id = :id`,
      {
        replacements: { id },
        type: QueryTypes.SELECT
      }
    );

    if (!rows.length) {
      return res.status(404).json({
        message: "Coffee tidak ditemukan"
      });
    }

    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
};

// CREATE
exports.create = async (req, res, next) => {
  try {
    const {
      nama, kategori_id, harga, deskripsi, stok, gambar
    } = req.body;

    const [rows] = await db.query(
      `INSERT INTO coffee
       (nama, kategori_id, harga, deskripsi, stok, gambar)
       VALUES
       (:nama, :kategori_id, :harga, :deskripsi, :stok, :gambar)
       RETURNING *`,
      {
        replacements: {
          nama, kategori_id, harga, deskripsi, stok, gambar
        }
      }
    );

    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
};

// UPDATE
exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      nama, kategori_id, harga, deskripsi, stok, gambar
    } = req.body;

    const [rows] = await db.query(
      `UPDATE coffee
       SET nama = :nama,
           kategori_id = :kategori_id,
           harga = :harga,
           deskripsi = :deskripsi,
           stok = :stok,
           gambar = :gambar
       WHERE id = :id
       RETURNING *`,
      {
        replacements: {
          id, nama, kategori_id, harga, deskripsi, stok, gambar
        }
      }
    );

    if (!rows.length) {
      return res.status(404).json({
        message: "Coffee tidak ditemukan"
      });
    }

    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
};

// DELETE
exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `DELETE FROM coffee
       WHERE id = :id
       RETURNING id`,
      {
        replacements: { id }
      }
    );

    if (!rows.length) {
      return res.status(404).json({
        message: "Coffee tidak ditemukan"
      });
    }

    res.json({
      message: "Coffee berhasil dihapus"
    });
  } catch (error) {
    next(error);
  }
};