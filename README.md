<h1 align="center">Kuzey Teknik</h1>

<h2 align="center"><kbd>&nbsp;&nbsp;DEMO&nbsp;&nbsp;</kbd></h2>

<p align="center">
  <b>EN / TR</b> — <a href="#english">English</a> · <a href="#türkçe">Türkçe</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-green.svg?style=flat-square" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/React-19.3-193336?style=flat-square" alt="React 19.3">
  <img src="https://img.shields.io/badge/TypeScript-7.1-2b4d52?style=flat-square" alt="TypeScript 7.1">
  <img src="https://img.shields.io/badge/Express-5.3-193336?style=flat-square" alt="Express 5.3">
  <img src="https://img.shields.io/badge/SQLite-3-2b4d52?style=flat-square" alt="SQLite 3">
  <img src="https://img.shields.io/badge/Playwright-Tested-193336?style=flat-square" alt="Playwright">
</p>

---

<a name="english"></a>
## English

<details open>
<summary><b>Click to collapse / expand English documentation</b></summary>

<br>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#security">Security</a>
</p>

Kuzey Teknik is a service and repair tracking application designed for electronics and computer repair shops. The admin service desk and customer portal run on a shared ticket lifecycle and persistent SQLite database.

### Features

| Customer portal | Admin panel |
| --- | --- |
| Service record creation | Service desk dashboard and live stats |
| Status lookup via tracking code | Technician assignment and status progression |
| Real-time status updates | Parts and labor cost tracking |
| Customer-visible technician notes | Internal notes and audit trail |
| Mobile-responsive layout | Safe record deletion with confirmation modal |

Ticket stages follow the strict sequence **Open → In Review → Waiting for Parts → Repaired → Delivered**. Skipping stages or moving backward is prevented on the server, and every change is logged in the action history.

### Quick start

Node.js **20 or higher** (24 LTS recommended) and npm **10+** are required.

```bash
git clone [https://github.com/ibrahimdvn/Kuzey-Teknik.git](https://github.com/ibrahimdvn/Kuzey-Teknik.git)
cd Kuzey-Teknik
npm ci
npm run dev
```

| Address | Description |
| --- | --- |
| [localhost:5173](http://localhost:5173) | Admin service desk |
| [localhost:5173/portal](http://localhost:5173/portal) | Customer portal |
| [localhost:3001](http://localhost:3001) | Express API |

The demo password in the development environment is `admin123`.

### Configuration

| Variable | Description |
| --- | --- |
| `ADMIN_PASSWORD` | Production admin password (required) |
| `DB_PATH` | SQLite file path, default `data/kuzey.sqlite` |
| `NODE_ENV` | Runtime mode (`production`) |
| `COOKIE_SECURE` | `true` in HTTPS environments |
| `PORT` | API port, default `3001` |
| `DEMO_MODE` | Passwordless demo mode for development (`false` in production) |

### Architecture

```mermaid
flowchart LR
  C[Customer portal] --> A[Express API]
  P[Admin panel] --> A
  A --> S[Ticket lifecycle rules]
  S --> D[(SQLite)]
```

| Technology | Usage |
| --- | --- |
| React 19.3 + Vite 8.4 | Frontend interfaces and HMR |
| TypeScript 7.1 | Strict shared domain types |
| Express.js 5.3 | REST API, sessions, and middleware |
| SQLite3 | Persistent tickets, notes, and audit trails |
| Lucide React 1.96 | UI icons |
| Playwright & `tsx --test` | E2E and unit tests |

```text
src/              Frontend (React + TypeScript)
server/           Backend (Express API & SQLite)
shared/           Shared domain types and constants
tests/            Unit tests
e2e/              Browser tests (Playwright)
public/           Static assets
docs/             Documentation
```

### Quality checks

```bash
npm run typecheck
npm run test
npm run e2e
npm run build
npm start
```

### Security

Admin endpoints are protected by password authentication and 8-hour HttpOnly sessions. The API enforces CORS/origin validation, parameterized SQL queries (SQL injection prevention), and rate limiting (60 requests/minute). In production, enable HTTPS (`COOKIE_SECURE=true`) and set a strong `ADMIN_PASSWORD`.

### Design, sources & license

Petrol (`#193336`) and orange alert accents with Inter and IBM Plex Mono typography form the interface. Inspired by [Plane](https://github.com/makeplane/plane), [shadcn-admin](https://github.com/satnaing/shadcn-admin), and [Chatwoot](https://github.com/chatwoot/chatwoot).

This project is licensed under the **MIT License**. See [LICENSE](LICENSE) for details.

</details>

---

<a name="türkçe"></a>
## Türkçe

<details>
<summary><b>Türkçe dokümantasyonu görüntülemek için tıklayın</b></summary>

<br>

<p align="center">
  <a href="#özellikler">Özellikler</a> ·
  <a href="#hızlı-başlangıç">Hızlı başlangıç</a> ·
  <a href="#mimari">Mimari</a> ·
  <a href="#güvenlik">Güvenlik</a>
</p>

Kuzey Teknik, elektronik ve bilgisayar servisleri için geliştirilmiş bir servis ve arıza takip uygulamasıdır. Yönetici servis masası ve müşteri portalı ortak bir kayıt yaşam döngüsü ve kalıcı SQLite veritabanı üzerinde çalışır.

### Özellikler

| Müşteri portalı | Yönetici paneli |
| --- | --- |
| Cihaz ve arıza kaydı oluşturma | Servis masası özeti ve canlı istatistikler |
| Takip koduyla durum sorgulama | Teknisyen atama ve durum ilerletme |
| Gerçek zamanlı durum güncellemeleri | Parça ve işçilik maliyet takibi |
| Müşteriye görünür teknik notlar | İç notlar ve işlem geçmişi (audit trail) |
| Mobil uyumlu arayüz | Onay modallı güvenli kayıt silme |

Kayıt aşamaları **Açık → İnceleniyor → Parça Bekliyor → Onarıldı → Teslim Edildi** sırasını izler. Durum atlama ve geriye geçiş sunucu tarafında engellenir; her değişiklik işlem geçmişine kaydedilir.

### Hızlı başlangıç

Node.js **20 veya üzeri** (24 LTS önerilir) ve npm **10+** gereklidir.

```bash
git clone [https://github.com/ibrahimdvn/Kuzey-Teknik.git](https://github.com/ibrahimdvn/Kuzey-Teknik.git)
cd Kuzey-Teknik
npm ci
npm run dev
```

| Adres | Açıklama |
| --- | --- |
| [localhost:5173](http://localhost:5173) | Yönetici servis masası |
| [localhost:5173/portal](http://localhost:5173/portal) | Müşteri portalı |
| [localhost:3001](http://localhost:3001) | Express API |

Geliştirme ortamındaki demo parolası `admin123` değeridir.

### Yapılandırma

| Değişken | Açıklama |
| --- | --- |
| `ADMIN_PASSWORD` | Üretim yönetici parolası (zorunlu) |
| `DB_PATH` | SQLite dosya yolu, varsayılan `data/kuzey.sqlite` |
| `NODE_ENV` | Çalışma ortamı (`production`) |
| `COOKIE_SECURE` | HTTPS ortamında `true` |
| `PORT` | API portu, varsayılan `3001` |
| `DEMO_MODE` | Geliştirme için şifresiz demo modu (üretimde `false`) |

### Mimari

```mermaid
flowchart LR
  C[Müşteri portalı] --> A[Express API]
  P[Yönetici paneli] --> A
  A --> S[Kayıt yaşam döngüsü]
  S --> D[(SQLite)]
```

| Teknoloji | Kullanım |
| --- | --- |
| React 19.3 + Vite 8.4 | Ön yüz arayüzleri ve HMR |
| TypeScript 7.1 | Ortak katı alan tipleri |
| Express.js 5.3 | REST API, oturumlar ve ara katmanlar |
| SQLite3 | Kalıcı kayıt, not ve işlem geçmişi |
| Lucide React 1.96 | Arayüz simgeleri |
| Playwright ve `tsx --test` | E2E ve birim testleri |

```text
src/              Ön yüz (React + TypeScript)
server/           Arka uç (Express API ve SQLite)
shared/           Ortak alan tipleri ve sabitler
tests/            Birim testleri
e2e/              Tarayıcı testleri (Playwright)
public/           Statik dosyalar
docs/             Dokümantasyon
```

### Kalite kontrolleri

```bash
npm run typecheck
npm run test
npm run e2e
npm run build
npm start
```

### Güvenlik

Yönetici uçları parola doğrulaması ve 8 saatlik HttpOnly oturumlarla korunur. API; CORS/origin doğrulaması, parametreli SQL sorguları (SQL injection koruması) ve hız sınırlama (60 istek/dakika) uygular. Üretimde HTTPS (`COOKIE_SECURE=true`) etkinleştirin ve güçlü bir `ADMIN_PASSWORD` belirleyin.

### Tasarım, kaynaklar ve lisans

Petrol yeşili (`#193336`) ve turuncu vurgu renkleri ile Inter ve IBM Plex Mono tipografisi arayüz kimliğini oluşturur. [Plane](https://github.com/makeplane/plane), [shadcn-admin](https://github.com/satnaing/shadcn-admin) ve [Chatwoot](https://github.com/chatwoot/chatwoot) yaklaşımından ilham alınmıştır.

Bu proje **MIT Lisansı** altında lisanslanmıştır. Ayrıntılar için [LICENSE](LICENSE) dosyasına bakın.

</details>
