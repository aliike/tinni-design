# Tinni Studio

## Genel Bakış
Mobilya (mutfak, banyo, TV ünitesi) tasarım ve maliyet hesaplama uygulaması. Kullanıcılar modüler dolap bileşenlerini 3D sahnede yerleştirir, boyutlandırır, MDF kesim optimizasyonu (nesting) yapar, maliyet hesaplar, Excel/PDF export alır ve AI ile render oluşturur.

## Tech Stack
- **Dil:** TypeScript (strict mode)
- **Framework:** Next.js 14+ (App Router)
- **UI:** React 18 + Tailwind CSS
- **3D:** Three.js r160+ via @react-three/fiber + @react-three/drei
- **State:** Zustand
- **Excel:** xlsx-js-style
- **PDF:** jsPDF + jspdf-autotable
- **AI:** Google Gemini API (render + image analysis)
- **Test:** Vitest + React Testing Library + Playwright
- **Paket:** pnpm

> **İleri Aşama (bu migration kapsamında değil):** PostgreSQL + Prisma ORM, NextAuth.js

## Proje Yapısı
```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx
│   ├── page.tsx
│   ├── editor/page.tsx     # Ana 3D editör
│   └── api/                # Server-side API routes
│       ├── ai/render/      # Gemini render endpoint
│       ├── ai/analyze/     # Kitchen analyzer endpoint
│       └── export/         # Excel/PDF generation
├── components/
│   ├── ui/                 # Button, Slider, Modal, Panel
│   ├── layout/             # LeftSidebar, RightSidebar, BottomPanel, TopBar
│   ├── editor/             # Viewport, CameraBar, ViewModeToggle, ViewGizmo
│   ├── modules/            # 3D modül bileşenleri (R3F)
│   │   ├── ModuleRenderer.tsx  # Tip bazlı modül router/dispatcher
│   │   ├── BaseCabinet.tsx, WallCabinet.tsx, TallCabinet.tsx, DrawerUnit.tsx
│   │   ├── BathroomCabinet.tsx, SpecialModules.tsx
│   │   └── parts/          # CabinetBody, Door, Shelf, Handle, Leg, GolaProfil
│   ├── nesting/            # NestingCanvas, NestingView
│   ├── cost/               # CostSummary, BOMView
│   ├── export/             # ExcelExport, PdfExport
│   └── ai/                 # AIRenderModal, KitchenAnalyzer
├── lib/                    # Saf iş mantığı (UI bağımsız)
│   ├── three/              # materials.ts, scene-setup.ts, camera-utils.ts
│   ├── nesting/            # nesting-engine.ts, free-rect-split.ts
│   ├── cost/               # cost-calculator.ts, hardware-calculator.ts
│   ├── bom/                # parts-calculator.ts
│   ├── export/             # excel-generator.ts, pdf-generator.ts
│   └── ai/                 # gemini-client.ts, render-prompt.ts, analyzer-prompt.ts
├── stores/                 # Zustand stores
│   ├── editor-store.ts     # modules[], selectedId, shadingMode
│   ├── history-store.ts    # historyStack, undo/redo
│   ├── nesting-store.ts    # sheetSize, kerf, grainMode, edgeBandMode
│   ├── cost-store.ts       # currency, rates
│   └── ui-store.ts         # sidebarOpen, language, activeTab
├── types/                  # module.ts, nesting.ts, cost.ts, ai.ts (TÜM tipler burada)
├── constants/              # library.ts, categories.ts, costs.ts, defaults.ts, module-type-map.ts
├── hooks/                  # useTranslation, useKeyboardShortcuts
└── i18n/                   # tr.ts, en.ts, index.ts
```

## Mimari Kurallar

### Genel
1. Her dosya TEK bir sorumluluk taşımalı (SRP)
2. İş mantığı `lib/` altında, UI `components/` altında — asla karıştırma
3. Tüm fonksiyonlar pure function olmalı (mümkün olduğunca)
4. Side effect'ler yalnızca hooks ve store action'larında olmalı
5. `any` tipi YASAK — her değişken açıkça tiplendirilmeli
6. Hardcoded değer YASAK — `constants/` kullan
7. `console.log` YASAK — production'da proper logging kullan
8. Tüm tipler `src/types/` altında merkezi tanımlanır — `lib/` altında ayrı types.ts OLMAZ

### 3D Modül Mimarisi
1. Her modül tipi kendi component'ında (BaseCabinet.tsx, WallCabinet.tsx vb.)
2. `ModuleRenderer.tsx` tip bazlı doğru component'e yönlendirir (router/dispatcher)
3. Ortak 3D parçalar `parts/` altında paylaşımlı component
4. Materyal oluşturma `lib/three/materials.ts` üzerinden — component içinde yapma
5. Modül boyutları props olarak gelir, state'ten OKUNMAZ
6. buildMesh mantığı yerine declarative JSX kullan (@react-three/fiber)

### State Yönetimi
1. Global state Zustand store'larında
2. Component-local state `useState` ile (AI modülleri dahil)
3. Derived state (hesaplanan) `useMemo` veya store selector ile
4. Store action'ları senkron olmalı; async işler ayrı utility fonksiyonlarında
5. Undo/Redo ayrı `history-store.ts`'de yönetilir

### Nesting Algoritması
- Guillotine cut / free rectangle split yöntemi
- `lib/nesting/` altında, UI'dan bağımsız saf hesaplama
- Girdiler: parça listesi + plaka boyutu + kerf + grain/edge ayarları
- Çıktılar: yerleştirilmiş parçalar + plaka sayısı + fire oranı
- HER DEĞİŞİKLİKTE birim testlerle doğrula

### Maliyet Hesaplama
- MDF m² * birim fiyat
- Aksesuar: menteşe, kulp, ayak, minifix, pim, vida, ray, amortisör, profil, cam, ayna, LED, askı seti
- İşçilik oranı: toplam maliyetin %'si olarak
- Döviz: TL/USD/EUR
- `lib/cost/` altında, store'dan bağımsız saf fonksiyonlar

### BOM (Parça Listesi)
- `calculateModuleParts()` her modül tipine göre parça çıkarır
- YAN, ALT TABLA, UST TABLA/KAYIT, ARKALIK, KAPAK, RAF, ÇEKMECE CEPHESİ
- Kalınlık: gövde 1.8cm, arkalık 0.8cm (varsayılan)
- Kapak boşluğu (gap) hesabı dahil

## Adlandırma Kuralları
- Dosyalar: kebab-case (cost-calculator.ts)
- Component'ler: PascalCase (CostCalculator)
- Fonksiyonlar/değişkenler: camelCase (calculateCost)
- Tipler/Interface: PascalCase (ModuleInstance)
- Enum: PascalCase key, UPPER_SNAKE value (ModuleType.BASE_SINGLE)
- Sabitler: UPPER_SNAKE_CASE (MAX_HISTORY)
- Store: camelCase (useEditorStore)
- Test: [dosya-adı].test.ts / .spec.ts

## Modül Tipleri (Referans)
```
Alt Dolaplar: base, base_double, drawer, base_drawer_door, base_bottle,
              base_profile, base_profile_double, drawer_profile,
              base_profile_drawer_door
Üst Dolaplar: wall, wall_double, wall_glass, wall_double_glass,
              wall_double_lift, wall_double_lift_glass
Boy Dolaplar: tall, tall_fridge_lift
Banyo:        bath_base_sink, bath_base_double, bath_wall_1, bath_wall_2,
              bath_mirror_single, bath_mirror_double, bath_open_shelf
TV:           tv_base
Özel:         sliding_wardrobe (giysi dolabı)
```

## Migration Durumu
Güncel ilerleme `PLAN.md` dosyasında takip ediliyor.

- [x] FAZ 0: Hazırlık (proje scaffold)
- [x] FAZ 1: Tip tanımları ve sabitler
- [x] FAZ 2: İş mantığı çekirdeği + birim testler
- [x] FAZ 3: State management (Zustand)
- [ ] FAZ 4: UI bileşenleri — Layout
- [ ] FAZ 5: 3D Viewport (R3F) — EN KRİTİK
- [ ] FAZ 6: Nesting ve BOM UI
- [ ] FAZ 7: Export sistemi
- [ ] FAZ 8: AI entegrasyonları
- [ ] FAZ 9: i18n ve polishing
- [ ] FAZ 10: Test ve dağıtım

## Kritik Notlar
- Geçiş sırasında mevcut GÖRÜNÜM ve FONKSİYONALİTE değişmemeli
- Her modül taşındıktan sonra orijinalle görsel karşılaştırma yapılmalı
- Nesting ve maliyet sonuçları orijinalle birebir eşleşmeli
- Orijinal kaynak: `docs/original/` altında referans olarak saklanıyor
- Three.js r128 → r160+ geçişinde API farkları kontrol edilmeli
- Gemini API anahtarı server-side'da tutulmalı (.env)

## Test Stratejisi
- **Unit:** lib/ altındaki tüm saf fonksiyonlar (nesting, cost, bom, hardware)
- **Integration:** Modül oluştur → nesting → maliyet zinciri
- **E2E:** Modül ekle → boyutlandır → nesting görüntüle → export al
- **Görsel:** Modül 3D screenshot → baseline karşılaştır

## Claude Code İçin Prompt Rehberi
1. Görev verirken PLAN.md'deki ilgili maddeye referans ver
2. "X fonksiyonunu `lib/Y/Z.ts` olarak taşı, birim testini yaz" formatı kullan
3. Büyük görevleri maks 200 satır/dosya parçalarına böl
4. Her görev sonunda: "PLAN.md'deki [FAZ X, madde Y] tamamlandı olarak işaretle"
5. 3D değişikliklerden sonra: "Wire, solid, render modlarında kontrol et"
