# Tinni Studio - Migration Planı ve Checklist

## Hedef Tech Stack

| Bileşen | Teknoloji | Neden |
|---------|-----------|-------|
| **Dil** | TypeScript (strict mode) | Tip güvenliği, refactoring kolaylığı, IDE desteği |
| **Framework** | Next.js 14+ (App Router) | SSR/SSG, API Routes, dosya bazlı routing, production-ready |
| **UI** | React + Tailwind CSS | Component bazlı UI, utility-first CSS, mevcut tasarıma uyum |
| **3D Engine** | Three.js (ES module, r160+) | Mevcut 3D kodla uyum, @react-three/fiber ile React entegrasyonu |
| **3D React** | @react-three/fiber + @react-three/drei | Three.js'in React-native kullanımı, declarative 3D |
| **State** | Zustand | Basit, performanslı, TypeScript uyumlu, 3D state için ideal |
| **Excel** | xlsx-js-style (mevcut) | Zaten kullanılıyor, sorunsuz |
| **PDF** | jsPDF + AutoTable (mevcut) | Zaten kullanılıyor, sorunsuz |
| **Test** | Vitest + React Testing Library + Playwright | Unit + integration + E2E |
| **Paket Yöneticisi** | pnpm | Hızlı, disk verimli |

> **İleri Aşama (bu migration kapsamında değil):** PostgreSQL + Prisma ORM, NextAuth.js (Auth.js)

---

## Migration Fazları

### FAZ 0: Hazırlık (~2,000 token)
> Amaç: Altyapı kurulumu, hiçbir fonksiyonalite değişikliği yok

**Görevler:**
- [x] Next.js 14 projesi oluştur (TypeScript, Tailwind, App Router)
- [x] Dizin yapısını kur (aşağıdaki mimari)
- [x] Temel konfigürasyon dosyaları (tsconfig, tailwind, eslint)
- [x] Git repository başlat, .gitignore ekle
- [x] `claude.md` ve `PLAN.md` dosyalarını projeye yerleştir
- [x] Orijinal kaynağı `docs/original/` altına kopyala
- [x] Temel bağımlılıkları kur (three, zustand vb.)

**Hedef Dizin Yapısı:**
```
tinni-studio/
├── claude.md                    # Claude Code konfigürasyonu
├── PLAN.md                      # Migration checklist (bu dosya)
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
├── public/
│   └── textures/                # HDR, texture dosyaları
├── src/
│   ├── app/                     # Next.js App Router
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── api/                 # API Routes
│   │   │   ├── ai/
│   │   │   │   ├── render/route.ts
│   │   │   │   └── analyze/route.ts
│   │   │   └── export/
│   │   │       ├── excel/route.ts
│   │   │       └── pdf/route.ts
│   │   └── editor/
│   │       └── page.tsx         # 3D Editör sayfası
│   ├── components/
│   │   ├── ui/                  # Atomik bileşenler
│   │   │   ├── Button.tsx
│   │   │   ├── Slider.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── Panel.tsx
│   │   ├── layout/              # Sayfa düzeni
│   │   │   ├── LeftSidebar.tsx
│   │   │   ├── RightSidebar.tsx
│   │   │   ├── BottomPanel.tsx
│   │   │   └── TopBar.tsx
│   │   ├── editor/              # 3D Editör bileşenleri
│   │   │   ├── Viewport.tsx
│   │   │   ├── ModuleLibrary.tsx
│   │   │   ├── PropertiesPanel.tsx
│   │   │   ├── CameraBar.tsx
│   │   │   ├── ViewModeToggle.tsx
│   │   │   └── ViewGizmo.tsx
│   │   ├── modules/             # 3D Modül bileşenleri
│   │   │   ├── ModuleRenderer.tsx  # Tip bazlı router/dispatcher
│   │   │   ├── BaseCabinet.tsx
│   │   │   ├── WallCabinet.tsx
│   │   │   ├── TallCabinet.tsx
│   │   │   ├── DrawerUnit.tsx
│   │   │   ├── BathroomCabinet.tsx
│   │   │   ├── SpecialModules.tsx
│   │   │   └── parts/
│   │   │       ├── CabinetBody.tsx
│   │   │       ├── Door.tsx
│   │   │       ├── Shelf.tsx
│   │   │       ├── Handle.tsx
│   │   │       ├── Leg.tsx
│   │   │       └── GolaProfil.tsx
│   │   ├── nesting/
│   │   │   ├── NestingCanvas.tsx
│   │   │   └── NestingView.tsx
│   │   ├── cost/
│   │   │   ├── CostSummary.tsx
│   │   │   └── BOMView.tsx
│   │   ├── export/
│   │   │   ├── ExcelExport.tsx
│   │   │   └── PdfExport.tsx
│   │   └── ai/
│   │       ├── AIRenderModal.tsx
│   │       └── KitchenAnalyzer.tsx
│   ├── lib/
│   │   ├── three/
│   │   │   ├── materials.ts
│   │   │   ├── scene-setup.ts
│   │   │   └── camera-utils.ts
│   │   ├── nesting/
│   │   │   ├── nesting-engine.ts
│   │   │   └── free-rect-split.ts
│   │   ├── cost/
│   │   │   ├── cost-calculator.ts
│   │   │   └── hardware-calculator.ts
│   │   ├── bom/
│   │   │   └── parts-calculator.ts
│   │   ├── export/
│   │   │   ├── excel-generator.ts
│   │   │   └── pdf-generator.ts
│   │   └── ai/
│   │       ├── gemini-client.ts
│   │       ├── render-prompt.ts
│   │       ├── analyzer-prompt.ts
│   │       └── analyzer-processor.ts
│   ├── stores/
│   │   ├── editor-store.ts
│   │   ├── history-store.ts
│   │   ├── nesting-store.ts
│   │   ├── cost-store.ts
│   │   └── ui-store.ts
│   ├── types/
│   │   ├── module.ts
│   │   ├── nesting.ts
│   │   ├── cost.ts
│   │   └── ai.ts
│   ├── constants/
│   │   ├── library.ts
│   │   ├── categories.ts
│   │   ├── costs.ts
│   │   ├── module-type-map.ts
│   │   └── defaults.ts
│   ├── hooks/
│   │   ├── useTranslation.ts
│   │   └── useKeyboardShortcuts.ts
│   └── i18n/
│       ├── tr.ts
│       ├── en.ts
│       └── index.ts
├── tests/
│   ├── unit/
│   │   ├── nesting-engine.test.ts
│   │   ├── cost-calculator.test.ts
│   │   ├── parts-calculator.test.ts
│   │   ├── hardware-calculator.test.ts
│   │   ├── editor-store.test.ts
│   │   └── regression.test.ts
│   ├── integration/
│   │   └── full-flow.test.ts
│   └── e2e/
│       └── editor-flow.spec.ts
└── docs/
    └── original/                # Orijinal monolitik kaynak kod
```

---

### FAZ 1: Tip Tanımları ve Sabitler (~1,500 token)
> Amaç: Tüm veri yapılarını TypeScript'e taşı

- [x] `types/module.ts` — ModuleDefinition, ModuleInstance, ModuleType
- [x] `types/nesting.ts` — NestingPart, Sheet, FreeRect, PlacedPart, NestingConfig, NestingResult
- [x] `types/cost.ts` — CostConfig, HardwareSummary, CurrencyType, CostBreakdown
- [x] `types/ai.ts` — AIModel, RenderState, ChatMessage, ChatPart
- [x] `constants/library.ts` — LIBRARY objesi typed olarak (42 modül)
- [x] `constants/categories.ts` — CATEGORIES yapısı (mutfak, banyo, tv)
- [x] `constants/costs.ts` — COSTS objesi + döviz varsayılanları
- [x] `constants/defaults.ts` — Tüm varsayılan değerler (12 sabit)
- [x] `constants/module-type-map.ts` — MODULE_TYPE_MAP (49 eşleme)
- [x] `i18n/tr.ts`, `i18n/en.ts`, `i18n/index.ts` — Çeviri dosyaları (145 anahtar)

**Doğrulama:** `npx tsc --noEmit` hata vermemeli.

---

### FAZ 2: İş Mantığı Çekirdeği (~3,000 token)
> Amaç: Saf fonksiyonları ayrıştır, birim testleri yaz

- [x] `lib/bom/parts-calculator.ts` — `calculateModuleParts()` taşı
- [x] `lib/cost/hardware-calculator.ts` — `getSingleModuleHardware()` + `getHardwareSummary()` taşı
- [x] `lib/cost/cost-calculator.ts` — Maliyet hesaplama fonksiyonları
- [x] `lib/nesting/nesting-engine.ts` — Nesting algoritması taşı
- [x] `lib/nesting/free-rect-split.ts` — Rectangle split logic

**Birim Testleri (HER BİRİ İÇİN):**
- [x] `tests/unit/parts-calculator.test.ts` (13 test)
- [x] `tests/unit/hardware-calculator.test.ts` (15 test)
- [x] `tests/unit/nesting-engine.test.ts` (15 test)

**Doğrulama:** `pnpm test` tüm testler yeşil. Orijinal HTML ile aynı sonuçlar.

---

### FAZ 3: State Management (~1,500 token)
> Amaç: Global değişkenleri Zustand store'larına taşı

- [x] `stores/editor-store.ts` — modules[], selectedId, shadingMode, addModule, updateModule, deleteModule, copyModule
- [x] `stores/history-store.ts` — historyStack, historyIndex, saveState, undo, redo
- [x] `stores/nesting-store.ts` — sheetSize, kerf, grainMode, edgeBandMode, separateDoorsMode
- [x] `stores/cost-store.ts` — currency, usdRate, eurRate
- [x] `stores/ui-store.ts` — sidebarOpen, language, activeTab, propertiesPanelOpen
- [x] `tests/unit/editor-store.test.ts` (7 test)

**Doğrulama:** `pnpm test` tüm testler yeşil. Undo/redo fonksiyonel.

---

### FAZ 4: UI Bileşenleri — Layout (~2,500 token)
> Amaç: Ana sayfa düzenini React component'lere çevir

- [ ] Tailwind config (renkler, fontlar)
- [ ] `app/editor/page.tsx` — Editör sayfası
- [ ] `components/layout/LeftSidebar.tsx` — Kütüphane paneli (açılır/kapanır)
- [ ] `components/layout/RightSidebar.tsx` — Özellikler + maliyet + export
- [ ] `components/layout/BottomPanel.tsx` — Nesting + BOM tabloları
- [ ] `components/layout/TopBar.tsx` — Logo, butonlar
- [ ] `components/ui/Slider.tsx`, `Modal.tsx`, `Panel.tsx`
- [ ] `components/editor/ModuleLibrary.tsx` — Kütüphane kartları
- [ ] `components/editor/PropertiesPanel.tsx` — Modül kontrolleri
- [ ] `components/nesting/NestingView.tsx` — Nesting kontrolleri (canvas boş)
- [ ] `components/cost/BOMView.tsx` — BOM + aksesuar tabloları (veri boş)
- [ ] `components/cost/CostSummary.tsx` — Maliyet gösterimi
- [ ] `components/export/ExportPanel.tsx` — Export butonları

**Doğrulama:** Sayfa düzeni orijinale benziyor, panel açma/kapama çalışıyor.

---

### FAZ 5: 3D Viewport (@react-three/fiber) (~4,000 token)
> Amaç: Three.js kodunu React-Three-Fiber'a taşı — EN KRİTİK FAZ

- [ ] `components/editor/Viewport.tsx` — R3F Canvas kurulumu
- [ ] `lib/three/materials.ts` — Materyal fabrikası (wire/solid/render)
- [ ] `components/modules/parts/CabinetBody.tsx` — Gövde (yan, alt, üst, arkalık)
- [ ] `components/modules/parts/Door.tsx` — Kapak
- [ ] `components/modules/parts/Shelf.tsx` — Raf
- [ ] `components/modules/parts/Handle.tsx` — Kulp (U tipi)
- [ ] `components/modules/parts/Leg.tsx` — Ayak
- [ ] `components/modules/parts/GolaProfil.tsx` — Gola profil
- [ ] `components/modules/BaseCabinet.tsx` — Alt dolap (tüm varyantlar)
- [ ] `components/modules/WallCabinet.tsx` — Üst dolap (tüm varyantlar)
- [ ] `components/modules/TallCabinet.tsx` — Boy dolap
- [ ] `components/modules/DrawerUnit.tsx` — Çekmece ünitesi + çekmeceli kapaklı
- [ ] `components/modules/BathroomCabinet.tsx` — Banyo modülleri
- [ ] `components/modules/SpecialModules.tsx` — TV, şişelik, sürgülü dolap
- [ ] `components/modules/ModuleRenderer.tsx` — Tip bazlı router/dispatcher
- [ ] TransformControls entegrasyonu (modül taşıma)
- [ ] Seçim ve hover efektleri
- [ ] `components/editor/CameraBar.tsx` — Kamera preset butonları
- [ ] `components/editor/ViewModeToggle.tsx` — Wire/Solid/Render
- [ ] `components/editor/ViewGizmo.tsx` — Kamera gizmo küpü

**Doğrulama:** 
1. Her modül tipini sahneye ekle, 3D görüntüsü orijinalle aynı mı?
2. Wire/Solid/Render shading modları çalışıyor mu?
3. Modül taşıma, döndürme çalışıyor mu?
4. Kamera kontrolleri (orbit, pan, zoom, preset views) çalışıyor mu?

---

### FAZ 6: Nesting ve BOM UI (~1,500 token)
> Amaç: Alt panel bileşenlerini store'a bağla

- [ ] `components/nesting/NestingCanvas.tsx` — Canvas 2D nesting çizimi
- [ ] BOMView'ı store verisiyle bağla (parça listesi + aksesuar)
- [ ] CostSummary'yi store verisiyle bağla (maliyet hesabı)
- [ ] Reaktif bağlantılar: modül değişince → nesting + BOM + maliyet güncellenmeli
- [ ] Nesting error overlay

**Doğrulama:** Nesting görseli, BOM tablosu ve maliyet hesabı orijinalle birebir aynı.

---

### FAZ 7: Export Sistemi (~1,000 token)
> Amaç: Excel ve PDF export'u taşı

- [ ] `lib/export/excel-generator.ts` — `generateExcel()` taşı
- [ ] `lib/export/pdf-generator.ts` — `generatePDF()` taşı
- [ ] `components/export/ExcelExport.tsx` — Store'a bağla
- [ ] `components/export/PdfExport.tsx` — Store'a bağla

**Doğrulama:** Üretilen Excel ve PDF dosyaları orijinal formatla aynı.

---

### FAZ 8: AI Entegrasyonları (~2,000 token)
> Amaç: AI modüllerini taşı

- [ ] `lib/ai/gemini-client.ts` — Gemini API wrapper
- [ ] `lib/ai/render-prompt.ts` — Render system prompt
- [ ] `lib/ai/analyzer-prompt.ts` — Kitchen analyzer prompt
- [ ] `lib/ai/analyzer-processor.ts` — Sonuç işleme, smartMatch, fixPositions
- [ ] `components/ai/AIRenderModal.tsx` — Render modal UI
- [ ] `components/ai/KitchenAnalyzer.tsx` — Analyzer modal UI
- [ ] AI butonlarını viewport'a entegre et

**Doğrulama:** AI render ve kitchen analyzer modalları açılıyor, UI çalışıyor.

---

### FAZ 9: i18n ve Polishing (~500 token)
> Amaç: Çeviri sistemi, son düzeltmeler

- [ ] `hooks/useTranslation.ts` — Çeviri hook'u
- [ ] Tüm component'lerdeki hardcoded text'leri t() ile değiştir
- [ ] TR/EN toggle çalışsın
- [ ] `hooks/useKeyboardShortcuts.ts` — Delete, Ctrl+Z, Ctrl+Y, Ctrl+D
- [ ] Undo/Redo butonları ve entegrasyonu
- [ ] Loading state'leri
- [ ] Overlay logo, controls legend
- [ ] Edge banding modal

---

### FAZ 10: Test ve Dağıtım (~1,500 token)
> Amaç: Kapsamlı test, deployment hazırlığı

- [ ] `tests/integration/full-flow.test.ts` — Tam iş akışı testi
- [ ] `tests/unit/regression.test.ts` — Tüm modüller için regresyon
- [ ] README.md oluştur
- [ ] `pnpm lint` + `pnpm build` + `pnpm test` — hepsi başarılı
- [ ] Final git commit

---

## Token Kullanım Stratejisi

### Toplam Tahmini Token: ~20,000-25,000

| Faz | Tahmini Token | Strateji |
|-----|---------------|----------|
| 0: Hazırlık | 2,000 | Scaffold + config, tek seferde |
| 1: Tipler | 1,500 | Tüm tipler tek oturumda |
| 2: İş Mantığı | 3,000 | Her modül + testi ayrı görev |
| 3: State | 1,500 | Store'lar tek seferde |
| 4: UI Layout | 2,500 | Panel panel ilerle |
| 5: 3D Viewport | 4,000 | En kritik: alt parçalar → modüller → viewport |
| 6: Nesting/BOM | 1,500 | Canvas + tablolar |
| 7: Export | 1,000 | Mevcut kodu adapt et |
| 8: AI | 2,000 | İki modal ayrı ayrı |
| 9: i18n | 500 | Mekanik görev |
| 10: Test | 1,500 | E2E senaryolar |

### Token Tasarrufu İpuçları
1. Her görev öncesi `claude.md` güncel tutulacak
2. Her faz sonunda checklist güncellenecek
3. Mevcut kodun "bu bölümü taşı" formatında net referans verilecek
4. Fonksiyonlar tek tek değil, mantıksal gruplar halinde taşınacak
5. Test verisi mevcut LIBRARY'den alınacak (yeniden yazmaya gerek yok)

---

## Risk Değerlendirmesi

| Risk | Etki | Azaltma |
|------|------|---------|
| 3D görüntü farkları | Yüksek | Modül modül görsel karşılaştırma, screenshot baseline |
| Nesting sonucu farkları | Yüksek | Birim testlerle orijinal sonuçlarla karşılaştır |
| Maliyet hesap farkları | Yüksek | Sabit test verisiyle cross-validation |
| Three.js versiyon farkı (r128 → r160+) | Orta | API farkları dökümante edilmeli |
| R3F learning curve | Orta | ModuleRenderer pattern ile tutarlılık |
| Performans regresyonu | Düşük | FPS monitoring, profiling |
