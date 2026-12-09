DROP DATABASE IF EXISTS kasir_kelapa;
CREATE DATABASE kasir_kelapa;
USE kasir_kelapa;

CREATE TABLE menu (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  harga INT NOT NULL
);

CREATE TABLE transaksi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(10) NOT NULL,
  tanggal VARCHAR(20) NOT NULL DEFAULT '',
  waktu VARCHAR(10) NOT NULL,
  detail TEXT NOT NULL,
  total_porsi INT NOT NULL,
  total_harga INT NOT NULL,
  metode ENUM('Tunai', 'QRIS') NOT NULL,
  uang_bayar INT NOT NULL DEFAULT 0,
  kembalian INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE log_kelapa (
  id INT AUTO_INCREMENT PRIMARY KEY,
  waktu VARCHAR(10) NOT NULL,
  keterangan VARCHAR(255) NOT NULL,
  perubahan INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO menu (nama, harga) VALUES
('Es Kelapa Original', 8000),
('Es Kelapa Mutiara Ijo', 10000),
('Es Kelapa Gula Aren', 10000),
('Es Kelapa Jeruk Peras', 12000),
('Es Kelapa Susu Coklat', 12000),
('Kelapa Muda Utuh', 13000);