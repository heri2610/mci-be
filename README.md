# ZK Attendance API

Backend Express/TypeScript untuk authentication, RBAC, dan master data fase 2.

## Menjalankan

1. Salin `.env.example` menjadi `.env`, lalu isi koneksi MySQL dan `JWT_SECRET`.
2. Jalankan `yarn install`.
3. Jalankan `yarn db:migrate` untuk membuat atau memperbarui schema.
4. Isi nilai `ADMIN_SEED_*`, lalu jalankan `yarn db:seed` untuk membuat superadmin awal.
5. Jalankan `yarn dev`.

API memakai cookie HTTP-only `zk_access_token` dan response envelope `{ success, data, message }`.

- `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- `GET|POST|PATCH|DELETE /api/areas` (mutation hanya `superadmin`)
- `GET|POST|PATCH|DELETE /api/users` (superadmin only; delete menonaktifkan user)
- `GET|POST|PATCH|DELETE /api/departments` (mutation hanya `superadmin`)
- `GET|POST|PATCH|DELETE /api/employees` (authenticated dan area-scoped)
- `GET /api/dashboard/summary` (authenticated dan area-scoped)

Employee boleh tidak memiliki area. `admin_area` hanya melihat employee yang memiliki minimal satu area assignment yang sama, sedangkan `superadmin` melihat seluruh employee termasuk yang belum memiliki area.

Password hash, JWT secret, dan detail internal tidak dikirim ke client. Komunikasi device, attendance log, queue, dan integrasi eksternal belum termasuk fase ini.
