-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 09 Des 2026 pada 16.13
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `kasir_kelapa`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `kasir_log_kelapa`
--

CREATE TABLE `kasir_log_kelapa` (
  `id` int(11) NOT NULL,
  `tanggal` date NOT NULL,
  `waktu` char(5) NOT NULL,
  `keterangan` varchar(200) NOT NULL,
  `perubahan` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `kasir_menu`
--

CREATE TABLE `kasir_menu` (
  `id` int(11) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `harga` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `kasir_menu`
--

INSERT INTO `kasir_menu` (`id`, `nama`, `harga`) VALUES
(1, 'Es Kelapa Original', 8000),
(2, 'Es Kelapa Mutiara Ijo', 10000),
(3, 'Es Kelapa Gula Aren', 10000),
(4, 'Es Kelapa Jeruk Peras', 12000),
(5, 'Es Kelapa Susu Coklat', 12000),
(6, 'Kelapa Muda Utuh', 13000);

-- --------------------------------------------------------

--
-- Struktur dari tabel `kasir_transaksi`
--

CREATE TABLE `kasir_transaksi` (
  `id` int(11) NOT NULL,
  `tanggal` date NOT NULL,
  `waktu` char(5) NOT NULL,
  `detail` text NOT NULL,
  `total_porsi` int(11) NOT NULL,
  `total_harga` int(11) NOT NULL,
  `metode` varchar(10) NOT NULL,
  `uang_bayar` int(11) NOT NULL,
  `kembalian` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `log_kelapa`
--

CREATE TABLE `log_kelapa` (
  `id` int(11) NOT NULL,
  `waktu` varchar(10) NOT NULL,
  `keterangan` varchar(255) NOT NULL,
  `perubahan` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `menu`
--

CREATE TABLE `menu` (
  `id` int(11) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `harga` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `menu`
--

INSERT INTO `menu` (`id`, `nama`, `harga`) VALUES
(1, 'Es Kelapa Original', 8000),
(2, 'Es Kelapa Mutiara Ijo', 10000),
(3, 'Es Kelapa Gula Aren', 10000),
(4, 'Es Kelapa Jeruk Peras', 12000),
(5, 'Es Kelapa Susu Coklat', 12000),
(6, 'Kelapa Muda Utuh', 13000);

-- --------------------------------------------------------

--
-- Struktur dari tabel `transaksi`
--

CREATE TABLE `transaksi` (
  `id` int(11) NOT NULL,
  `kode` varchar(10) NOT NULL,
  `tanggal` varchar(20) NOT NULL DEFAULT '',
  `waktu` varchar(10) NOT NULL,
  `detail` text NOT NULL,
  `total_porsi` int(11) NOT NULL,
  `total_harga` int(11) NOT NULL,
  `metode` enum('Tunai','QRIS') NOT NULL,
  `uang_bayar` int(11) NOT NULL DEFAULT 0,
  `kembalian` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `transaksi`
--

INSERT INTO `transaksi` (`id`, `kode`, `tanggal`, `waktu`, `detail`, `total_porsi`, `total_harga`, `metode`, `uang_bayar`, `kembalian`, `created_at`) VALUES
(1, 'TRX0000001', '2026-12-09', '21.17', '{\"items\":[{\"id\":1,\"nama\":\"Es Kelapa Original\",\"harga\":8000,\"jumlah\":1,\"subtotal\":8000},{\"id\":2,\"nama\":\"Es Kelapa Mutiara Ijo\",\"harga\":10000,\"jumlah\":1,\"subtotal\":10000}]}', 2, 18000, 'Tunai', 50000, 32000, '2026-12-09 14:17:23'),
(2, 'TRX0000002', '2026-12-09', '21.22', '{\"items\":[{\"id\":2,\"nama\":\"Es Kelapa Mutiara Ijo\",\"harga\":10000,\"jumlah\":1,\"subtotal\":10000},{\"id\":4,\"nama\":\"Es Kelapa Jeruk Peras\",\"harga\":12000,\"jumlah\":1,\"subtotal\":12000}]}', 2, 22000, 'Tunai', 50000, 28000, '2026-12-09 14:22:47'),
(3, 'TRX0000003', '2026-12-09', '21.23', '{\"items\":[{\"id\":1,\"nama\":\"Es Kelapa Original\",\"harga\":8000,\"jumlah\":1,\"subtotal\":8000},{\"id\":6,\"nama\":\"Kelapa Muda Utuh\",\"harga\":13000,\"jumlah\":1,\"subtotal\":13000}]}', 2, 21000, 'Tunai', 50000, 29000, '2026-12-09 14:23:42'),
(4, 'TRX0000004', '2026-12-09', '21.46', '{\"items\":[{\"id\":4,\"nama\":\"Es Kelapa Jeruk Peras\",\"harga\":12000,\"jumlah\":1,\"subtotal\":12000}],\"catatan\":\"tanpa gula\"}', 1, 12000, 'Tunai', 12000, 0, '2026-12-09 14:46:13');

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `kasir_log_kelapa`
--
ALTER TABLE `kasir_log_kelapa`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `kasir_menu`
--
ALTER TABLE `kasir_menu`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `kasir_transaksi`
--
ALTER TABLE `kasir_transaksi`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `log_kelapa`
--
ALTER TABLE `log_kelapa`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `menu`
--
ALTER TABLE `menu`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `transaksi`
--
ALTER TABLE `transaksi`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `kasir_log_kelapa`
--
ALTER TABLE `kasir_log_kelapa`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `kasir_transaksi`
--
ALTER TABLE `kasir_transaksi`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `log_kelapa`
--
ALTER TABLE `log_kelapa`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `menu`
--
ALTER TABLE `menu`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT untuk tabel `transaksi`
--
ALTER TABLE `transaksi`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
