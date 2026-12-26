<h1 align="center">🛠️ Kuzey Teknik - Service & Repair Tracking System</h1>

<h2 align="center"><kbd>&nbsp;&nbsp;DEMO&nbsp;&nbsp;</kbd></h2>

<p align="center">
  <b>EN / TR</b> — <a href="#english">English</a> · <a href="#türkçe">Türkçe</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-UNLICENSED-red.svg" alt="License: UNLICENSED"></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-7.1-blue" alt="TypeScript"></a>
  <a href="https://react.dev"><img src="https://img.shields.io/badge/React-19.3-61dafb?logo=react" alt="React"></a>
  <a href="https://expressjs.com"><img src="https://img.shields.io/badge/Express-5.3-90c53f?logo=express" alt="Express"></a>
  <a href="https://www.sqlite.org"><img src="https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite" alt="SQLite"></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/Node.js-20+-68A063?logo=node.js" alt="Node.js"></a>
  <a href="https://github.com/ibrahimdvn"><img src="https://img.shields.io/badge/GitHub-ibrahimdvn-black?logo=github" alt="GitHub"></a>
</p>

---

<a name="english"></a>
## English

<details open>
<summary><b>Click to collapse / expand English documentation</b></summary>

<br>

A **modern**, **fast**, and **user-friendly** web application designed for electronics and computer repair services.

> 📱 **Administrators** can operate the technical service desk, and **customers** can track their service records in real time.

<div align="center">

![Kuzey Teknik service desk](docs/servis-masasi.png)

**Admin Panel - Service Desk**

![Kuzey Teknik customer portal](docs/musteri-portali.png)

**Customer Portal - Status Tracking**

</div>

---

### ✨ Features

#### 🎯 Admin Panel
- **Dashboard**: Service desk overview (Active, In Review, Pending, Completed)
- **Record Management**:
  - ✅ Fast service record creation
  - ✅ Status progression (Open → In Review → Waiting for Parts → Repaired → Delivered)
  - ✅ Technician assignment and tracking
  - ✅ Cost management (parts + labor)
  - ✅ Safe deletion of erroneous records (with confirmation modal)
- **Technician Management**: Team members, active status
- **Technical Notes**:
  - Customer-visible notes
  - Internal notes (technicians only)
  - Action history (audit trail)
- **Live Statistics**: Real-time updates

#### 👥 Customer Portal
- **📝 Create Record**: Device details, issue description
- **🔍 Tracking System**: Check status using the tracking code
- **📊 Status Tracking**: Real-time updates
- **💬 Customer Notes**: Notes added by the technician
- **📱 Responsive**: Compatible with mobile, tablet, and desktop

#### 🔐 Security
- **Admin Authentication**: Password-protected administrator access
- **Session Management**: Secure session (8-hour token)
- **CORS & Origin Validation**: Request origin verification
- **SQL Injection Prevention**: Parameterized queries
- **Rate Limiting**: DDoS protection (60 requests/minute)
- **HTTPS Support**: Secure cookie settings

#### ⚡ Performance
- **Instant Updates**: All actions are live and smooth (no refresh required!)
- **Hot Module Replacement**: Instant updates during development
- **Responsive Design**: Mobile-first approach
- **Accessibility**: Keyboard navigation, screen reader support
- **TypeScript**: Type safety and IDE support

---

### 🚀 Quick Start

#### Requirements
- **Node.js** 20+ (24 LTS recommended)
- **npm** 10+

#### Installation

```bash
# Clone the repository
git clone [https://github.com/ibrahimdvn/Kuzey-Teknik.git](https://github.com/ibrahimdvn/Kuzey-Teknik.git)
cd Kuzey-Teknik

# Install dependencies
npm ci

# Run in development mode (Demo)
npm run dev
```

**Access:**
- 🌐 **Frontend**: http://localhost:5173
- 🔌 **API**: http://localhost:3001
- 🔑 **Demo Password**: `admin123`

---

### 📋 Workflow

```
Customer → Create Record → System Generates Tracking Code
              ↓
      Admin Receives It
              ↓
 Technician Assignment + Status Progression
              ↓
Open → In Review → Waiting for Parts → Repaired → Delivered
              ↓
    Customer Tracks in Portal
```

**Features:**
- ✅ Protection against skipping statuses or moving backward
- ✅ All actions are recorded in the audit trail
- ✅ Separation between customer-visible vs. internal notes
- ✅ Cost tracking and reporting

---

### 🔧 Environment Variables

```bash
# Admin Password (Required in Production)
ADMIN_PASSWORD=secure_password_here

# Database path (default: data/kuzey.sqlite)
DB_PATH=data/kuzey.sqlite

# Node Environment
NODE_ENV=production

# HTTPS Support
COOKIE_SECURE=true

# API Port (default: 3001)
PORT=3001

# Demo Mode (For Development)
DEMO_MODE=false
```

**Production Example (PowerShell):**
```powershell
$env:NODE_ENV = "production"
$env:ADMIN_PASSWORD = "long-and-secure-password"
npm run build
npm start
```

---

### 📁 Project Structure

```
Kuzey-Teknik/
├── src/                      # Frontend (React + TypeScript)
│   ├── main.tsx             # Application entry point
│   ├── components.tsx       # Shared UI components
│   ├── ticket-forms.tsx     # Record forms & modals
│   ├── api.ts               # API client
│   └── style.css            # Global styles
├── server/                   # Backend (Express.js)
│   ├── index.ts             # Server entry point
│   ├── app.ts               # API endpoints & middleware
│   └── database.ts          # SQLite schema & queries
├── shared/                   # Shared code
│   └── domain.ts            # TypeScript types & constants
├── tests/                    # Unit tests
├── e2e/                      # Browser tests (Playwright)
├── public/                   # Static assets
├── docs/                     # Screenshots & documentation
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

### 🎮 Usage Guide

#### 🔑 Logging into the Admin Panel
1. Go to http://localhost:5173
2. Enter password: `admin123` (demo) or your configured password
3. Sign in

#### ➕ Creating a New Record
1. Click the "New service record" button
2. Fill in customer, device, and issue details
3. Select priority and submit
4. ✅ Tracking code will be generated automatically

#### ✏️ Updating a Record
1. Select a record from the records list
2. Update status, priority, and assign a technician
3. Enter cost details
4. Add a note (customer-visible or internal)
5. Save 💾

#### 🗑️ Deleting an Erroneous Record
1. Scroll down in the record panel
2. Click the "Delete record" button (red)
3. Click "Delete record" in the confirmation modal
4. ✅ The record is deleted immediately

#### 👥 Customer Portal
1. Go to http://localhost:5173/portal
2. Click the "New service record" button
3. Fill in the details and submit
4. **⚠️ Save your tracking code!**
5. Track your status under the record lookup option using your code

---

### 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| **Frontend Framework** | React 19.3 + TypeScript 7.1 |
| **Build Tool** | Vite 8.4 |
| **Backend Framework** | Express.js 5.3 |
| **Runtime** | Node.js 20+ |
| **Database** | SQLite3 |
| **UI Icons** | Lucide React 1.96 |
| **Styling** | CSS3 (Grid, Flexbox, Mobile-first) |
| **Testing** | Playwright, tsx --test |
| **Type Safety** | TypeScript strict mode |

---

### 📚 API Endpoints

#### Authentication
```
POST   /api/login              Admin login
POST   /api/logout             Close session
POST   /api/demo-session       Start demo session
GET    /api/session            Check session status
```

#### Records
```
GET    /api/tickets            List all records
GET    /api/tickets/:id        Get record details
POST   /api/tickets            Create new record
PATCH  /api/tickets/:id        Update record
DELETE /api/tickets/:id        Delete record
POST   /api/tickets/:id/notes  Add note
```

#### Tracking (Customer Lookup)
```
POST   /api/track              Query by tracking code
```

#### Technicians
```
GET    /api/technicians        List technicians
POST   /api/technicians        Add technician
PATCH  /api/technicians/:id    Update technician
```

---

### 🧪 Test & Build

```bash
# TypeScript type check
npm run typecheck

# Unit tests
npm run test

# E2E tests (Playwright)
npm run e2e

# Production build
npm run build

# Production server
npm start
```

**E2E tests with Edge:**
```powershell
$env:PLAYWRIGHT_CHANNEL = "msedge"
npm run e2e
```

---

### 📊 Status Lifecycle

```
┌──────────────────────────────────────────────────────────┐
│                     RECORD LIFECYCLE                     │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  Open  →  In Review  →  Waiting for Parts  →  Repaired   │
│                                                  ↓       │
│                                              Delivered   │
│                                                          │
│  ✅ Skipping statuses is prevented                       │
│  ✅ Moving backward is prevented                         │
│  ✅ Every transition is recorded in history              │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

---

### 🎨 Visual Design

- **Color Palette**: Petrol (#193336) + Orange alerts
- **Typography**: Inter (UI), IBM Plex Mono (Codes)
- **Layout**: CSS Grid + Flexbox, Mobile-first
- **Responsive**: Tables transform into cards on narrow screens
- **Accessibility**: WCAG compliant, Keyboard navigation

---

### 🌟 Highlighted Features

| Feature | Description |
|---------|-------------|
| **Instant Updates** | The list updates immediately after deletion |
| **Code Protection** | Reminds customers to save their code in the portal |
| **Demo Mode** | Passwordless login during development |
| **Hot Reload** | CSS and JS changes refresh instantly |
| **Multiple Note Types** | Customer-visible and internal notes |
| **Action History** | All changes are logged |
| **Responsive Tables** | Transform into cards on mobile |

---

### 📝 License

**UNLICENSED** - All commercial rights reserved.

---

### 🤝 Support & Contact

- 🐛 **Bug Reports**: [Issues](https://github.com/ibrahimdvn/Kuzey-Teknik/issues)
- 💡 **Suggestions**: [Discussions](https://github.com/ibrahimdvn/Kuzey-Teknik/discussions)
- 📧 **Email**: ibrahimdvn@example.com
- 🔗 **GitHub**: [@ibrahimdvn](https://github.com/ibrahimdvn)

---

### 🎓 References & Inspiration

- [Plane](https://github.com/makeplane/plane) - Project management UX
- [shadcn-admin](https://github.com/satnaing/shadcn-admin) - Admin dashboard design
- [Chatwoot](https://github.com/chatwoot/chatwoot) - Customer communication

</details>

---

<a name="türkçe"></a>
## Türkçe

<details>
<summary><b>Türkçe dokümantasyonu görüntülemek için tıklayın</b></summary>

<br>

Elektronik ve bilgisayar servisleri için tasarlanmış, **modern**, **hızlı** ve **kullanıcı dostu** bir web uygulamasıdır. 

> 📱 **Yöneticiler** teknik servisi işletebilir, **müşteriler** kendi servis kayıtlarını gerçek zamanlı takip edebilir.

<div align="center">

![Kuzey Teknik servis masası](docs/servis-masasi.png)

**Yönetim Paneli - Servis Masası**

![Kuzey Teknik müşteri portalı](docs/musteri-portali.png)

**Müşteri Portalı - Durum Takibi**

</div>

---

### ✨ Özellikler

#### 🎯 Yönetici Paneli
- **Dashboard**: Servis masası özeti (Aktif, İnceleme, Bekleyen, Tamamlanan)
- **Kayıt Yönetimi**: 
  - ✅ Hızlı servis kaydı oluşturma
  - ✅ Durum ilerletme (Açık → İnceleniyor → Parça Bekliyor → Onarıldı → Teslim Edildi)
  - ✅ Teknisyen atama ve takip
  - ✅ Maliyet yönetimi (parça + işçilik)
  - ✅ Hatalı kayıtları güvenli silme (onay modalı ile)
- **Teknisyen Yönetimi**: Ekip üyeleri, aktiflik durumu
- **Teknik Notları**: 
  - Müşteriye görünür notlar
  - İç notlar (sadece teknisyenler)
  - İşlem geçmişi (audit trail)
- **Canlı İstatistikler**: Gerçek zamanlı güncellemeler

#### 👥 Müşteri Portalı
- **📝 Kayıt Oluşturma**: Cihaz bilgileri, arıza açıklaması
- **🔍 Takip Sistemi**: Takip kodunu kullanarak durumunu sorgulama
- **📊 Durum Takibi**: Gerçek zamanlı güncellemeler
- **💬 Müşteri Notları**: Teknisyen tarafından eklenen notlar
- **📱 Responsive**: Mobil, tablet, masaüstü uyumlu

#### 🔐 Güvenlik
- **Admin Authentication**: Şifre korumalı yönetici erişimi
- **Session Management**: Güvenli oturum (8 saatlik token)
- **CORS & Origin Validation**: İstek kaynağı doğrulaması
- **SQL Injection Prevention**: Parameterized queries
- **Rate Limiting**: DDoS koruması (60 istek/dakika)
- **HTTPS Support**: Secure cookie ayarları

#### ⚡ Performans
- **Anlık Güncellemeler**: Tüm işlemler canlı ve akıcı (yenilemeye gerek yok!)
- **Hot Module Replacement**: Geliştirme sırasında anlık değişiklik
- **Responsive Design**: Mobile-first yaklaşım
- **Erişilebilirlik**: Keyboard navigation, screen reader desteği
- **TypeScript**: Tip güvenliği ve IDE desteği

---

### 🚀 Hızlı Başlangıç

#### Gereksinimler
- **Node.js** 20+ (24 LTS önerilir)
- **npm** 10+

#### Kurulum

```bash
# Repository'yi klonla
git clone [https://github.com/ibrahimdvn/Kuzey-Teknik.git](https://github.com/ibrahimdvn/Kuzey-Teknik.git)
cd Kuzey-Teknik

# Bağımlılıkları yükle
npm ci

# Geliştirme modunda çalıştır (Demo)
npm run dev
```

**Erişim:**
- 🌐 **Frontend**: http://localhost:5173
- 🔌 **API**: http://localhost:3001
- 🔑 **Demo Şifresi**: `admin123`

---

### 📋 İş Akışı

```
Müşteri → Kayıt Oluştur → Sistem Takip Kodu Üret
              ↓
        Yönetici Alır
              ↓
    Teknisyen Atama + Durum Ilerletme
              ↓
  Açık → İnceleniyor → Parça Bekliyor → Onarıldı → Teslim Edildi
              ↓
        Müşteri Portal'da Takip Eder
```

**Özellikler:**
- ✅ Durum atlamaya ve geriye geçişe karşı koruma
- ✅ Tüm işlemler işlem geçmişinde kaydedilir
- ✅ Müşteriye görünür vs. İç not ayrımı
- ✅ Maliyet takibi ve raporlama

---

### 🔧 Ortam Değişkenleri

```bash
# Admin Şifresi (Production'da zorunlu)
ADMIN_PASSWORD=güvenli_şifre_buraya

# Veritabanı yolu (varsayılan: data/kuzey.sqlite)
DB_PATH=data/kuzey.sqlite

# Node Ortamı
NODE_ENV=production

# HTTPS Desteği
COOKIE_SECURE=true

# API Port (varsayılan: 3001)
PORT=3001

# Demo Modu (Geliştirme için)
DEMO_MODE=false
```

**Production Örneği (PowerShell):**
```powershell
$env:NODE_ENV = "production"
$env:ADMIN_PASSWORD = "uzun-ve-güvenli-parola"
npm run build
npm start
```

---

### 📁 Proje Yapısı

```
Kuzey-Teknik/
├── src/                      # Frontend (React + TypeScript)
│   ├── main.tsx             # Application entry point
│   ├── components.tsx       # Shared UI components
│   ├── ticket-forms.tsx     # Record forms & modals
│   ├── api.ts               # API client
│   └── style.css            # Global styles
├── server/                   # Backend (Express.js)
│   ├── index.ts             # Server entry point
│   ├── app.ts               # API endpoints & middleware
│   └── database.ts          # SQLite schema & queries
├── shared/                   # Shared code
│   └── domain.ts            # TypeScript types & constants
├── tests/                    # Unit tests
├── e2e/                      # Browser tests (Playwright)
├── public/                   # Static assets
├── docs/                     # Screenshots & documentation
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

### 🎮 Kullanım Rehberi

#### 🔑 Yönetici Paneline Giriş
1. http://localhost:5173 adresine git
2. Şifre gir: `admin123` (demo) veya tanımladığın şifre
3. Oturum aç

#### ➕ Yeni Kayıt Oluşturma
1. "Yeni servis kaydı" butonuna tıkla
2. Müşteri, cihaz ve arıza bilgilerini doldur
3. Öncelik seç ve gönder
4. ✅ Takip kodu otomatik oluşturulacak

#### ✏️ Kayıt Güncelleme
1. Kayıtlar listesinden bir kaydı seç
2. Durum, öncelik, teknisyen ata
3. Maliyet bilgilerini gir
4. Not ekle (müşteriye görünür veya iç not)
5. Kaydet 💾

#### 🗑️ Hatalı Kayıt Silme
1. Kayıt panelinde aşağı scroll et
2. "Kaydı sil" butonuna tıkla (kırmızı)
3. Onay modalında "Kaydı sil" seçeneğine tıkla
4. ✅ Kayıt anında silinir

#### 👥 Müşteri Portalı
1. http://localhost:5173/portal adresine git
2. "Yeni servis kaydı" butonuna tıkla
3. Bilgileri doldur ve gönder
4. **⚠️ Takip kodunu sakla!**
5. Kodla "Servis kaydı sorgulanabilir" seçeneğinde durumunu takip et

---

### 🛠️ Teknoloji Stack

| Kategori | Teknoloji |
|----------|-----------|
| **Frontend Framework** | React 19.3 + TypeScript 7.1 |
| **Build Tool** | Vite 8.4 |
| **Backend Framework** | Express.js 5.3 |
| **Runtime** | Node.js 20+ |
| **Database** | SQLite3 |
| **UI Icons** | Lucide React 1.96 |
| **Styling** | CSS3 (Grid, Flexbox, Mobile-first) |
| **Testing** | Playwright, tsx --test |
| **Type Safety** | TypeScript strict mode |

---

### 📚 API Endpoints

#### Authentication
```
POST   /api/login              Yönetici girişi
POST   /api/logout             Oturumu kapat
POST   /api/demo-session       Demo oturum aç
GET    /api/session            Oturum durumunu kontrol
```

### Records (Kayıtlar)
```
GET    /api/tickets            Tüm kayıtları listele
GET    /api/tickets/:id        Kayıt detaylarını getir
POST   /api/tickets            Yeni kayıt oluştur
PATCH  /api/tickets/:id        Kayıt güncelle
DELETE /api/tickets/:id        Kayıt sil
POST   /api/tickets/:id/notes  Not ekle
```

#### Tracking (Müşteri Takibi)
```
POST   /api/track              Takip koduylasorgu
```

#### Technicians (Teknisyenler)
```
GET    /api/technicians        Teknisyen listesi
POST   /api/technicians        Teknisyen ekle
PATCH  /api/technicians/:id    Teknisyen güncelle
```

---

### 🧪 Test & Build

```bash
# TypeScript tip kontrolü
npm run typecheck

# Birim testleri
npm run test

# E2E testleri (Playwright)
npm run e2e

# Production build
npm run build

# Production sunucusu
npm start
```

**Edge ile E2E testleri:**
```powershell
$env:PLAYWRIGHT_CHANNEL = "msedge"
npm run e2e
```

---

### 📊 Durum Geçişi

```
┌──────────────────────────────────────────────────────────┐
│                    KAYIT YAŞAM DÖNGÜSÜ                   │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  Açık  →  İnceleniyor  →  Parça Bekliyor  →  Onarıldı   │
│                                               ↓          │
│                                         Teslim Edildi    │
│                                                          │
│  ✅ Durum atlaması engellenir                            │
│  ✅ Geriye geçiş engellenir                              │
│  ✅ Her geçiş işlem geçmişine kaydedilir               │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

---

### 🎨 Görsel Tasarım

- **Renk Paleti**: Petrol rengi (#193336) + Turuncu uyarılar
- **Tipografi**: Inter (UI), IBM Plex Mono (Kodlar)
- **Layout**: CSS Grid + Flexbox, Mobile-first
- **Responsive**: Dar ekranlarda tablolar → kartlara dönüşür
- **Erişilebilirlik**: WCAG uyumlu, Keyboard navigation

---

### 🌟 Öne Çıkan Özellikler

| Özellik | Açıklama |
|---------|----------|
| **Anlık Güncellemeler** | Silme işleminden sonra liste anında güncellenir |
| **Kod Koruma** | Müşteri portalında kod saklamayı hatırlatır |
| **Demo Modu** | Geliştirme sırasında şifresiz giriş |
| **Hot Reload** | CSS ve JS değişiklikleri anlık yenilenir |
| **Çoklu Not Türü** | Müşteriye görünür ve iç notlar |
| **İşlem Geçmişi** | Tüm değişiklikler kayıtlı |
| **Responsive Tables** | Mobilde kartlara dönüşür |

---

### 📝 Lisans

**UNLICENSED** - Ticari kullanım hakkı saklıdır.

---

### 🤝 Destek & İletişim

- 🐛 **Bug Raporu**: [Issues](https://github.com/ibrahimdvn/Kuzey-Teknik/issues)
- 💡 **Önerileri**: [Discussions](https://github.com/ibrahimdvn/Kuzey-Teknik/discussions)
- 📧 **Email**: ibrahimdvn@example.com
- 🔗 **GitHub**: [@ibrahimdvn](https://github.com/ibrahimdvn)

---

### 🎓 Referanslar & İlham

- [Plane](https://github.com/makeplane/plane) - Proje yönetimi UX
- [shadcn-admin](https://github.com/satnaing/shadcn-admin) - Admin dashboard tasarımı
- [Chatwoot](https://github.com/chatwoot/chatwoot) - Müşteri iletişimi

</details>
