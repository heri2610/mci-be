# Luma Human Capital Platform API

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
- `GET /api/devices` dan detail/log/template/stamp device (authenticated dan area-scoped)
- `GET /api/device-attendances` untuk list log kehadiran device dengan filter opsional `areaId`, `employeeId`, `from`, dan `to` (authenticated dan area-scoped).
- `GET /api/areas/lookup`, `GET /api/employees/lookup`, dan `GET /api/departments/lookup` mengembalikan opsi dropdown `{ id, code, name }` saja; hasilnya tetap mengikuti scope user.
- `PATCH|DELETE /api/devices/:id` (superadmin)
- `POST /api/device-actions/*` untuk reboot, clear log/admin, upload/download employee, download attendance, dan enrollment fingerprint (superadmin)
- `GET|POST /api/iclock/*` untuk komunikasi push ZKTeco: `ping`, `cdata`, `getrequest`, dan `devicecmd`
- `GET /api/sunfish/attendance/queue` untuk melihat antrean pengiriman. Status queue hanya `PENDING`, `PROCESSING`, dan `SENDED`.
- `GET /api/sunfish/attendance` untuk list device attendance beserta status Sunfish dan filter gabungan `deviceId`, `employeeId`, `departmentId`, `areaId`, `from`, `to`, serta `status` (`UNSENT`, `PENDING`, `PROCESSING`, `SENDED`, `FAILED`, `ALL`). `FAILED` adalah status hasil percobaan terakhir, bukan status queue.
- `GET /api/sunfish/attendance/:id/history` untuk melihat seluruh riwayat percobaan satu attendance.
- `POST /api/sunfish/attendance/queue` untuk memasukkan attendance ke antrean tanpa mengirim langsung. Body minimal: `{ "mode": "UNSENT" }`; mode yang tersedia adalah `UNSENT`, `FAILED`, dan `ALL`. Filter opsional: `attendanceIds`, `deviceIds`, `employeeId`, `departmentId`, `areaId`, `from`, `to`.
- `POST /api/sunfish/attendance/process` (superadmin) untuk mengambil antrean `PENDING` dan mengirim batch ke Sunfish. Endpoint tombol enqueue tidak memanggil Sunfish. Server juga menjalankan scheduler setiap 1 menit dengan batch default 50.

Queue hanya menyimpan state pekerjaan (`PENDING` → `PROCESSING` → `SENDED`). Setiap pengiriman membuat row baru di tabel history `sunfish_attendance_attempts`, sehingga kegagalan berulang tetap tersimpan. Retry hanya terjadi setelah enqueue manual; scheduler tidak mengambil row `SENDED`.

Payload Sunfish dibentuk sebagai `{ attendanceid, attend_date, geolocation: "0,0", status, id }`, dengan `attendanceid` dari `employee.nik` dan `attend_date` dalam format `YYYY-MM-DD HH:mm:ss`. Status parent `TRUE/FALSE` hanya status batch dan tidak dipakai untuk menandai semua item. Hasil response dicocokkan per attendance berdasarkan NIK dan tanggal: detail `SUCCESS` menjadi sukses, sedangkan detail yang gagal/tidak ditemukan saja yang menjadi gagal.

Employee boleh tidak memiliki area. `admin_area` hanya melihat employee yang memiliki minimal satu area assignment yang sama, sedangkan `superadmin` melihat seluruh employee termasuk yang belum memiliki area.

Password hash, JWT secret, dan detail internal tidak dikirim ke client. Endpoint iClock mendaftarkan serial number device secara otomatis ketika device melakukan heartbeat pertama. Jalankan `yarn db:migrate` setelah perubahan ini agar tabel device, attendance, biometric template, log, stamp, dan command queue dibuat.
