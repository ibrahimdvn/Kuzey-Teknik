# 🤝 Katkıda Bulunma Rehberi

Kuzey Teknik projesine katkıda bulunduğunuz için teşekkürler!

## 📋 Başlamadan Önce

1. Bu repositoryi fork et
2. `git clone https://github.com/[senin-username]/Kuzey-Teknik.git`
3. `cd Kuzey-Teknik && npm ci`
4. Yeni bir branch oluştur: `git checkout -b feature/ozelligi-ekle`

## 🛠️ Geliştirme

```bash
# Geliştirme sunucusu
npm run dev

# Testler
npm run test
npm run typecheck
npm run e2e

# Build
npm run build
```

## ✅ Kalite Kontrolleri

Kodu göndermeden önce şunları kontrol et:

```bash
# Type checking
npm run typecheck

# Tests
npm run test

# Browser tests
npm run e2e
```

## 📝 Commit Mesajları

Şu format kullan:

```
[type]: [açıklama]

[detaylı açıklama - isteğe bağlı]

Fixes #[issue-number]
```

**Types:**
- `feat:` - Yeni özellik
- `fix:` - Hata düzeltme
- `docs:` - Dokümantasyon
- `style:` - Kod stil değişikliği (formatting)
- `refactor:` - Kodun yeniden düzenlenmesi
- `perf:` - Performans iyileştirmesi
- `test:` - Test ekleme/düzeltme
- `chore:` - Build, dependencies, vb.

**Örnek:**
```
feat: Kayıtlara resim upload özelliği ekle

- Fotoğraf galerisi bileşeni
- Resim validasyonu
- S3 upload desteği

Fixes #123
```

## 🔄 Pull Request Süreci

1. Değişikliklerinizi commit et
2. Fork'unuza push et
3. GitHub'da Pull Request oluştur
4. Şablonu doldur
5. Açıklamayı detaylı yaz
6. İlgili issue'yu link et
7. İncelemeyi bekle

## 📋 PR Şablonu

```markdown
## Açıklama
Ne değiştiğini ve neden açıklayın.

## Tür
- [ ] Bug Fix
- [ ] Yeni Özellik
- [ ] Breaking Change
- [ ] Dokümantasyon

## İlgili Issues
Fixes #[issue-number]

## Test Edildi Mi?
- [ ] Evet
- [ ] Hayır

## Screenshots/Videos
Varsa ekle
```

## 🎯 Önemli Noktalar

### Code Style
- TypeScript strict mode kullan
- Türk karakterleri destekle (string'ler Türkçe)
- Componentler PascalCase
- Fonksiyonlar camelCase
- Stil işaretlemeleri BEM-ish

### Accessibility
- Keyboard navigation destekle
- ARIA labels ekle
- Color contrast kontrol et
- Screen reader uyumlu ol

### Performance
- Unnecessary re-renders engelle
- useCallback/useMemo kullan
- Lazy loading ekle
- Asset optimize et

### Security
- Input validation yap
- SQL injection engelle
- XSS koruması sağla
- Sensible data log'lama

## 📚 Dokümantasyon

- README.md güncelle
- API değişikliklerini dokümante et
- Code comments yaz
- Type annotations kullan

## 🚀 Yayınlama

Maintainerlar tarafından merge edildikten sonra:
- Automatic deployment trigger olur
- Production'a gider
- Release notes güncellenir

## ❓ Sorular?

- 💬 [Discussions](https://github.com/ibrahimdvn/Kuzey-Teknik/discussions)
- 🐛 [Issues](https://github.com/ibrahimdvn/Kuzey-Teknik/issues)
- 📧 ibrahimdvn@example.com

---

**Teşekkürler! 🎉**

Bu rehbere uyarak katkı vermek, projeyi daha iyi hale getirmeye yardımcı olur.
