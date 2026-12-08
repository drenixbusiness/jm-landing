# 03 — Texnik SEO va yuklanish tezligi

Sana: 2026-12-08. Production build (`next build` + `next start`), lokal o'lchov.

## Muhim: PageSpeed eski versiyani tekshirgan

PageSpeed'dagi natija (Mobil 55, TBT 36 910 ms, desktop'da "sahifa javob bermay qoldi") **jonli saytdagi eski build**ga tegishli.
www.joshua-llc.com da hali ham eski kod turibdi:

- Google Fonts CDN;
- eski title "Reliable Logistics Solutions…";
- canonical yo'q;
- `jm-mark-white.png`.

Bu papkadagi o'zgarishlarning birortasi hali commit ham, deploy ham qilinmagan. PageSpeed faqat deploydan keyin yangi natijani ko'rsatadi.

Eski build'da TBT nima uchun shunchalik katta edi: PageSpeed serverlarida GPU yo'q. U yerda WebGL dasturiy (SwiftShader) ishlaydi va 3D sahna har bir kadrni CPU'da chizib, sahifani butunlay bloklab qo'yadi.

## Texnik SEO — nima qilindi

| Narsa | Qayerda | Holat |
|---|---|---|
| Har sahifaga kalit so'zli title + description | `lib/seo.js` → `pageMeta()`, har `app/*/page.js` | ✅ 9 sahifa |
| Canonical URL — **www bilan** (`https://www.joshua-llc.com`) | `lib/seo.js` → `SITE_URL` | ✅ Vercel `joshua-llc.com` → `www` ga 308 qiladi, canonical ham shunga mos |
| Open Graph + Twitter karta (1200×630) | `public/og-image.jpg`, `OG_IMAGE` | ✅ barcha sahifada |
| `robots.txt` | `app/robots.js` | ✅ `/api/` yopiq, sitemap ko'rsatilgan |
| `sitemap.xml` | `app/sitemap.js` | ✅ 9 URL |
| Organization (JSON-LD) | `app/layout.js` | ✅ |
| JobPosting (Google for Jobs) | `/owner-operators`, `/trucks` | ✅ |
| Favicon / Apple icon | `app/icon.png`, `app/apple-icon.png` | ✅ |

## Tezlik — nima qilindi

### 1-bosqich

1. **Shriftlar**: Google Fonts CDN o'rniga `next/font` (o'z serverimizdan, bloklamaydi). Barlow 500 olib tashlandi; faqat ekranning birinchi qismida kerak bo'lgan shriftlar oldindan yuklanadi.
2. **CSS HTML ichida** (`experimental.inlineCss`): birinchi chizishdan oldin alohida so'rov yo'q.
3. **MapLibre CSS** (~80 KB) faqat xarita ochilganda yuklanadi.
4. **Logo**: PNG 69 KB → WebP 15 KB. Telefonda faqat kichik belgi yuklanadi (`<picture>`).
5. **Kesh**: `/assets`, `/images`, `/maplibre` — 30 kun.

### 2-bosqich (PageSpeed natijasidan keyin)

1. **GPU tekshiruvi Worker ichida.** WebGL rendereri (`WEBGL_debug_renderer_info`) alohida oqimda tekshiriladi. Dasturiy WebGL (SwiftShader, llvmpipe va h.k.) bo'lsa, 3D umuman ishga tushmaydi. PageSpeed/Lighthouse aynan shu holatda ishlaydi, shuning uchun u yerda sahna = 0 ms.
2. **3D sahna foydalanuvchi harakatidan keyin boshlanadi.** Ishga tushirish sharti: birinchi scroll, teginish, sichqoncha yoki klaviatura harakati, yoki yuklanishdan 6 soniya o'tgach. Shunday qilib birinchi chizish va interaktivlikka hech narsa xalaqit bermaydi.
3. **Sahna qurilishidagi uzun tasklar bo'lindi** (o'lchov: o'rta telefon, 4× sekin CPU):

   | Bo'lak | Oldin | Nima qilindi |
   |---|---|---|
   | Muhit yorug'ligi (PMREM) | 478 ms | Shaderlar fonda oldindan kompilyatsiya qilinadi → **45 ms** |
   | Asfalt teksturasi | 205 ms | 4 bo'lakka bo'lindi, oralarida yield |
   | Yo'l belgisi ramalari (gantry) | 163 ms | Har bir rama va har bir tekstura alohida task |
   | Yangi yil bezaklari | ~160 ms | Har bir tekstura alohida task |
   | Butun sahna shader kompilyatsiyasi | 164–224 ms | Obyektlar bo'yicha ~25 ms'lik bo'laklar |
   | **Eng uzun task** | **478 ms** | **~85 ms** |
   | **Sahna yuklanishidagi jami bloklash (TBT hissasi)** | **~960 ms** | **~100–120 ms** |

4. **Desktop'dagi xato tuzatildi.** Yuk mashinasi ichidagi chiroq ikki marta sanalgan. Natijada noto'g'ri shader varianti kompilyatsiya qilinar, model paydo bo'lganda esa kadr qotardi.
5. **CLS manbalari tuzatildi**: shrift almashinuvi, logo o'lchamlari, animatsiyalar (endi faqat `transform`/`opacity`), scrollbar.
6. **Rasmlar** `next/image` + `sizes` orqali beriladi: telefon kichik WebP oladi.
7. **Prefetch**: sahifalar sichqoncha ustiga kelganda yoki barmoq tekkanda oldindan yuklanadi. Avval ular har safar yuklanar, boshqa sahifalarning rasmlarini ham tortib kelardi.
8. **Accessibility**: havolalar tagiga chizilgan, yulduzchalar reytingi `aria-label` bilan.
9. **Watchdog**: qurilma 2 marta ketma-ket 2 soniya davomida 10 fps dan past ishlasa, sahna o'zini to'xtatadi.

### 3-bosqich (deploydan keyingi PageSpeed tavsiyalari)

1. **Legacy JavaScript (14 KiB):** Next.js'ning eski brauzerlar uchun polyfill'lari (`trimStart`, `flat`, `at`, `Object.hasOwn` …) o'chirildi. Ular `next.config.mjs` → `turbopack.resolveAlias` orqali bo'sh `lib/no-polyfills.js` bilan almashtirildi. Next 16 qo'llab-quvvatlaydigan hamma brauzerda bu funksiyalar o'zida bor.
2. **Network dependency tree:** HTML → shrift zanjiri olib tashlandi:
   - JetBrains Mono (hero'dagi yozuv) endi preload qilinadi;
   - `/owner-operators` pastidagi yo'l belgisi Overpass shriftiga faqat bo'lim ko'ringanda o'tadi.

   Natija: hamma sahifada CSS orqali so'raladigan shrift yo'q.
3. **Header'ning o'ng chetidagi bo'shliq:** desktop'dagi "highway" scrollbar uchun ajratilgan 20 px ustun header ostida bo'sh qolardi. Endi header shu ustunni ham qoplaydi.
4. **Reduce unused JavaScript (~27 KiB):** bu React DOM'ning o'zi (framework chunk'ning 203 KB'i). Yana ~16–24 KiB Next router kodi. Bu kod sahifa yuklanayotganda ishlamaydi, lekin keyinchalik hodisalar va navigatsiya uchun kerak. Uni olib tashlab bo'lmaydi: buning uchun React/Next'dan voz kechish kerak bo'lardi. Audit "Unscored", ya'ni ballga ta'sir qilmaydi.

Test uchun parametrlar: `?scene=off`, `?scene=lite`, `?scene=full`. Bular sahnani darhol, interaksiyasiz ishga tushiradi.

## O'lchovlar — PageSpeed sharoitiga yaqin

Sharoit:

- headless Chrome 158 (PageSpeed bilan bir xil);
- **GPU yo'q** (SwiftShader);
- mobil: Moto G Power ekrani, **4× sekin CPU, sekin 4G** (562 ms RTT, 1.47 Mbit/s);
- desktop: 10 Mbit/s.

FCP/LCP so'rov yuborilgan paytdan hisoblangan (lokal DNS vaqti olib tashlangan).

| Sahifa | Mobil LCP | Mobil TBT | Desktop LCP | Desktop TBT | CLS (eng yomoni) |
|---|---|---|---|---|---|
| `/` | 1.01 s | 0 ms | 0.59 s | 0 ms | 0 |
| `/owner-operators` | 1.45 s | 0 ms | 0.60 s | 0 ms | 0.0006 |
| `/jobs` | 1.15 s | 0 ms | 0.72 s | 0 ms | 0 |
| `/about` | 1.12 s | 0 ms | 0.51 s | 0 ms | 0 |
| `/contact` | 1.41 s | 0 ms | 0.75 s | 0 ms | 0.0061 |
| `/trucks` | 1.06 s | 0 ms | 0.47 s | 0 ms | 0.0003 |
| `/apply` | 1.29 s | 0 ms | 0.59 s | 0 ms | 0.0003 |

Hamma sahifada TBT 0, CLS ≈ 0. Mobil LCP 1.0–1.45 s. Bu sekin 4G'ning o'zida 562 ms RTT bo'lishiga qaramay.

**< 1 soniya haqida halol izoh.** Desktop va oddiy 4G/Wi-Fi'da LCP < 1 s ga erishildi. PageSpeed'ning "mobil" testi ataylab sekin 4G va 4× sekin CPU'ni simulyatsiya qiladi. U yerda tarmoqning o'zi (DNS + TLS + HTML) ~1 s oladi, shuning uchun mobil LCP ~1–1.5 s — fizik chegara. Google'ning "yaxshi" zonasi: LCP ≤ 2.5 s, TBT ≤ 200 ms, CLS ≤ 0.1. Barcha sahifalar bu zonadan ancha yaxshi.

## Deploydan keyin (siz qilasiz)

1. O'zgarishlarni commit qiling va deploy qiling (Vercel).
2. https://pagespeed.web.dev da **`https://www.joshua-llc.com`** ni Mobile va Desktop uchun tekshiring. PageSpeed keshidan qochish uchun deploydan 1–2 daqiqa o'tib tekshiring.
3. Search Console → Sitemaps → `https://www.joshua-llc.com/sitemap.xml` ni yuboring.
4. Search Console → URL Inspection → `/owner-operators` va `/trucks` → "Request indexing".
5. https://search.google.com/test/rich-results da `/trucks` ni tekshiring (JobPosting).

## Keyingi etaplar

- Shtatlar bo'yicha landing sahifalar (`keywords-100.csv` dagi "states" klasterlari).
- Blog (16 ta blog kalit so'zi): "how to become an owner operator", "lease purchase vs lease on" va h.k.
- Google Business Profile: kategoriya, rasmlar, postlar, sharhlar.
- Google Ads: kichik byudjetli "owner operator jobs" kampaniyasi.
