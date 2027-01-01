const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { QueryTypes } = require('sequelize');

const db = require('../config/sequelize');

const {
    createAccessToken,
    createRefreshToken,
    hashToken
} = require('../utils/token');

// ==============================
// REGISTER
// ==============================
async function register(req, res, next) {
    try {
        const { nama, email, password } = req.body;

        if (!nama || !email || !password) {
            return res.status(400).json({
                message: 'Nama, email, dan password wajib diisi.'
            });
        }

        const namaBersih = nama.trim();
        const emailBersih = email.trim().toLowerCase();

        if (!namaBersih) {
            return res.status(400).json({
                message: 'Nama wajib diisi.'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailBersih)) {
            return res.status(400).json({
                message: 'Format email tidak valid.'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password minimal 6 karakter.'
            });
        }

        const existing = await db.query(
            'SELECT id FROM "user" WHERE email = :email',
            {
                replacements: { email: emailBersih },
                type: QueryTypes.SELECT
            }
        );

        if (existing.length > 0) {
            return res.status(409).json({
                message: 'Email sudah terdaftar.'
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const [user] = await db.query(
            `INSERT INTO "user" (nama, email, password_hash, role)
             VALUES (:nama, :email, :passwordHash, 'pelanggan')
             RETURNING id, nama, email, role`,
            {
                replacements: {
                    nama: namaBersih,
                    email: emailBersih,
                    passwordHash
                },
                type: QueryTypes.SELECT
            }
        );

        const accessToken = createAccessToken(user);
        const refreshToken = createRefreshToken(user);

        await db.query(
            `UPDATE "user"
             SET refresh_token_hash = :tokenHash,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = :id`,
            {
                replacements: {
                    tokenHash: hashToken(refreshToken),
                    id: user.id
                }
            }
        );

        return res.status(201).json({
            message: 'Registrasi berhasil.',
            user,
            accessToken,
            refreshToken
        });

    } catch (err) {
        if (err.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                message: 'Email sudah terdaftar.'
            });
        }

        next(err);
    }
}

// ==============================
// LOGIN
// ==============================
async function login(req, res, next) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email dan password wajib diisi.'
            });
        }

        const emailBersih = email.trim().toLowerCase();

        const rows = await db.query(
            `SELECT id, nama, email, password_hash, role
             FROM "user"
             WHERE email = :email`,
            {
                replacements: { email: emailBersih },
                type: QueryTypes.SELECT
            }
        );

        if (rows.length === 0) {
            return res.status(401).json({
                message: 'Email atau password salah.'
            });
        }

        const dataUser = rows[0];

        const passwordValid = await bcrypt.compare(
            password,
            dataUser.password_hash
        );

        if (!passwordValid) {
            return res.status(401).json({
                message: 'Email atau password salah.'
            });
        }

        const user = {
            id: dataUser.id,
            nama: dataUser.nama,
            email: dataUser.email,
            role: dataUser.role
        };

        const accessToken = createAccessToken(user);
        const refreshToken = createRefreshToken(user);

        await db.query(
            `UPDATE "user"
             SET refresh_token_hash = :tokenHash,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = :id`,
            {
                replacements: {
                    tokenHash: hashToken(refreshToken),
                    id: user.id
                }
            }
        );

        return res.json({
            message: 'Login berhasil.',
            user,
            accessToken,
            refreshToken
        });

    } catch (err) {
        next(err);
    }
}

// ==============================
// REFRESH TOKEN
// ==============================
async function refresh(req, res, next) {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(401).json({
                message: 'Refresh token tidak ditemukan.'
            });
        }

        const payload = jwt.verify(
            refreshToken,
            process.env.JWT_REFRESH_SECRET
        );

        if (payload.type !== 'refresh') {
            return res.status(401).json({
                message: 'Refresh token tidak valid.'
            });
        }

        const rows = await db.query(
            `SELECT id, nama, email, role, refresh_token_hash
             FROM "user"
             WHERE id = :id`,
            {
                replacements: { id: payload.id },
                type: QueryTypes.SELECT
            }
        );

        if (rows.length === 0) {
            return res.status(401).json({
                message: 'Pengguna tidak ditemukan.'
            });
        }

        const dataUser = rows[0];

        if (
            !dataUser.refresh_token_hash ||
            dataUser.refresh_token_hash !== hashToken(refreshToken)
        ) {
            return res.status(401).json({
                message: 'Refresh token tidak valid atau sudah digunakan.'
            });
        }

        const user = {
            id: dataUser.id,
            nama: dataUser.nama,
            email: dataUser.email,
            role: dataUser.role
        };

        const newAccessToken = createAccessToken(user);
        const newRefreshToken = createRefreshToken(user);

        await db.query(
            `UPDATE "user"
             SET refresh_token_hash = :tokenHash,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = :id`,
            {
                replacements: {
                    tokenHash: hashToken(newRefreshToken),
                    id: user.id
                }
            }
        );

        return res.json({
            message: 'Token berhasil diperbarui.',
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        });

    } catch (err) {
        return res.status(401).json({
            message: 'Refresh token tidak valid atau sudah kedaluwarsa.'
        });
    }
}

// ==============================
// LOGOUT
// ==============================
async function logout(req, res, next) {
    try {
        await db.query(
            `UPDATE "user"
             SET refresh_token_hash = NULL,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = :id`,
            {
                replacements: {
                    id: req.user.id
                }
            }
        );

        return res.json({
            message: 'Logout berhasil.'
        });

    } catch (err) {
        next(err);
    }
}

// ==============================
// UPDATE PROFILE
// ==============================
async function updateProfile(req, res, next) {
    try {
        const { nama, email } = req.body;
        const userId = req.user.id;

        if (!nama || !email) {
            return res.status(400).json({
                message: 'Nama dan email wajib diisi.'
            });
        }

        const namaBersih = nama.trim();
        const emailBersih = email.trim().toLowerCase();

        if (!namaBersih) {
            return res.status(400).json({
                message: 'Nama wajib diisi.'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailBersih)) {
            return res.status(400).json({
                message: 'Format email tidak valid.'
            });
        }

        const existing = await db.query(
            `SELECT id
             FROM "user"
             WHERE email = :email AND id != :userId`,
            {
                replacements: {
                    email: emailBersih,
                    userId
                },
                type: QueryTypes.SELECT
            }
        );

        if (existing.length > 0) {
            return res.status(409).json({
                message: 'Email sudah digunakan oleh pengguna lain.'
            });
        }

        const [user] = await db.query(
            `UPDATE "user"
             SET nama = :nama,
                 email = :email,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = :userId
             RETURNING id, nama, email, role`,
            {
                replacements: {
                    nama: namaBersih,
                    email: emailBersih,
                    userId
                },
                type: QueryTypes.SELECT
            }
        );

        if (!user) {
            return res.status(404).json({
                message: 'Pengguna tidak ditemukan.'
            });
        }

        return res.json({
            message: 'Profil berhasil diperbarui.',
            user
        });

    } catch (err) {
        if (err.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                message: 'Email sudah digunakan oleh pengguna lain.'
            });
        }

        next(err);
    }
}

// ==============================
// EXPORT
// ==============================
module.exports = {
    register,
    login,
    refresh,
    logout,
    updateProfile
};