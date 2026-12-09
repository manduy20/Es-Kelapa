
const express = require("express");
const mysql = require("mysql2/promise");
const path = require("path");

const app = express();

const useSSL = process.env.TIDB_ENABLE_SSL === "true";

const dbConfig = {
  host: process.env.TIDB_HOST || process.env.DB_HOST || "localhost",
  port: Number(process.env.TIDB_PORT || 3306),
  user: process.env.TIDB_USER || process.env.DB_USER || "root",
  password: process.env.TIDB_PASSWORD || process.env.DB_PASS || "",
  database: process.env.TIDB_DATABASE || process.env.DB_NAME || "kasir_kelapa",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ...(useSSL ? {
    ssl: {
      minVersion: "TLSv1.2"
    }
  } : {})
};

const pool = mysql.createPool(dbConfig);

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/state", async (req, res) => {
  try {
    const [menu] = await pool.query(
      "SELECT id, nama, harga FROM menu ORDER BY id"
    );

    const [transaksi] = await pool.query(`
      SELECT id, kode, tanggal, waktu, detail,
             total_porsi AS totalPorsi,
             total_harga AS totalHarga,
             metode,
             uang_bayar AS uangBayar,
             kembalian
      FROM transaksi
      ORDER BY created_at DESC, id DESC
    `);

    const [logStok] = await pool.query(`
      SELECT id,
             DATE_FORMAT(created_at, '%Y-%m-%d') AS tanggal,
             waktu, keterangan, perubahan
      FROM log_kelapa
      ORDER BY created_at DESC, id DESC
    `);

    res.json({ menu, transaksi, logStok });
  } catch (error) {
    console.error("GET /api/state:", error);
    res.status(500).json({
      error: "Gagal mengambil data database: " + error.message
    });
  }
});

app.post("/api/transaksi", async (req, res) => {
  let connection;
  let transactionStarted = false;

  try {
    const {
      waktu,
      detail,
      totalPorsi,
      totalHarga,
      metode,
      uangBayar,
      kembalian
    } = req.body;

    const porsi = Number(totalPorsi);
    const total = Number(totalHarga);
    const bayar = Number(uangBayar || 0);
    const kembali = Number(kembalian || 0);

    if (
      !detail ||
      !Number.isInteger(porsi) ||
      porsi <= 0 ||
      !Number.isFinite(total) ||
      total <= 0 ||
      !["Tunai", "QRIS"].includes(metode)
    ) {
      return res.status(400).json({
        error: "Data transaksi tidak lengkap atau tidak valid."
      });
    }

    const tanggal = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(new Date());

    connection = await pool.getConnection();

    await connection.beginTransaction();
    transactionStarted = true;

    const [result] = await connection.query(`
      INSERT INTO transaksi
      (kode, tanggal, waktu, detail, total_porsi, total_harga,
       metode, uang_bayar, kembalian)
      VALUES ('', ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      tanggal,
      String(waktu || "00:00").slice(0, 5),
      String(detail),
      porsi,
      total,
      metode,
      bayar,
      kembali
    ]);

    const kode = "TRX" + String(result.insertId).padStart(7, "0");

    await connection.query(
      "UPDATE transaksi SET kode = ? WHERE id = ?",
      [kode, result.insertId]
    );

    await connection.commit();
    transactionStarted = false;

    res.status(201).json({
      ok: true,
      id: result.insertId,
      kode,
      tanggal
    });
  } catch (error) {
    if (connection && transactionStarted) {
      await connection.rollback();
    }

    console.error("POST /api/transaksi:", error);

    res.status(500).json({
      error: "Gagal menyimpan transaksi: " + error.message
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

app.post("/api/log-kelapa", async (req, res) => {
  try {
    const { waktu, keterangan, perubahan } = req.body;
    const nilai = Number(perubahan);

    if (!Number.isInteger(nilai) || nilai === 0) {
      return res.status(400).json({
        error: "Jumlah perubahan harus berupa bilangan bulat selain nol."
      });
    }

    await pool.query(`
      INSERT INTO log_kelapa (waktu, keterangan, perubahan)
      VALUES (?, ?, ?)
    `, [
      String(waktu || "00:00").slice(0, 5),
      String(keterangan || "Catatan kelapa").slice(0, 255),
      nilai
    ]);

    res.status(201).json({ ok: true });
  } catch (error) {
    console.error("POST /api/log-kelapa:", error);

    res.status(500).json({
      error: "Gagal menyimpan catatan: " + error.message
    });
  }
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

if (!process.env.VERCEL) {
  app.listen(Number(process.env.PORT || 3000), () => {
    console.log("Kasir aktif di http://localhost:3000");
  });
}

module.exports = app;
