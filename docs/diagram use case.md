# Use Case Diagram KopiLokal

```mermaid
graph TD
    Pelanggan["Pelanggan"]
    Admin["Admin"]

    A["Registrasi"]
    B["Login"]
    C["Lihat Daftar Kopi"]
    D["Cari Kopi"]
    E["Buat Pesanan"]
    F["Lihat Pesanan"]
    G["Kelola Data Kopi"]
    H["Kelola Kategori"]
    I["Kelola Status Pesanan"]

    Pelanggan --> A
    Pelanggan --> B
    Pelanggan --> C
    Pelanggan --> D
    Pelanggan --> E
    Pelanggan --> F

    Admin --> B
    Admin --> G
    Admin --> H
    Admin --> I
```