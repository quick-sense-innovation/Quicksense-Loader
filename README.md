# Quick Sense Loader

Sabhi Quick Sense websites ke liye ek hi animated loader. Season ke hisaab se logo aur mahaul apne aap badalta hai. Har website apna size, text, background, effect aur progress alag rakh sakti hai.

**Sabse aasan tareeka:** `npm install`, phir `npm run demo` chalao aur http://localhost:4173 kholo. Settings chuno, phir **Copy code**.

## 1. Loader ko website mein laana

| Tareeka | Kab | Kaise |
|---|---|---|
| **File** | Koi bhi website | `dist/quicksense-loader.js` apni site mein upload karo |
| **npm** | React, Next.js, Vue | `npm install github:quick-sense-innovation/Quicksense-Loader#v1.3.0` |
| **Link** | Repo **public** ho tabhi | `https://cdn.jsdelivr.net/gh/quick-sense-innovation/Quicksense-Loader@v1.3.0/dist/quicksense-loader.js` |

Repo private ho to npm wala tareeka tabhi chalega jab us computer ya server (Vercel, Render) ko repo ka access ho. File wala tareeka hamesha chalta hai.

## 2. Lagana

### Koi bhi website (HTML, PHP)

`<head>` mein. `async`, `defer` ya `type="module"` mat lagana, warna loader der se aayega ya nahi aayega.

```html
<script src="/quicksense-loader.js" data-auto
  data-size="140"
  data-text="Sensing Your Site, Please Wait"></script>
```

Page load hote hi loader khud hat jaata hai, zyada se zyada 15 second mein.

### Shopify

File ko theme ke `assets` mein daalo, phir `layout/theme.liquid` ke `<head>` mein:

```liquid
<script src="{{ 'quicksense-loader.js' | asset_url }}" data-auto></script>
```

### WordPress

File ko child theme ke folder mein daalo, phir `header.php` ke `<head>` mein:

```php
<script src="<?php echo esc_url( get_stylesheet_directory_uri() ); ?>/quicksense-loader.js" data-auto></script>
```

Speed plugin (WP Rocket, LiteSpeed) ho to is file ko "delay / defer JavaScript" se exclude karo.

### React

```jsx
import { QuickSenseLoading } from 'quicksense-loader/react';

<QuickSenseLoading show={loading} size={140} text="Loading orders" />
```

`show` false hote hi exit animation chalta hai. Card ya button ke andar: `<QuickSenseLoading inline markOnly size={48} />`.

### Next.js (App Router)

`app/loading.js` banao. Page badalte waqt loader khud aayega:

```jsx
import { QuickSenseLoading } from 'quicksense-loader/react';
export default function Loading() { return <QuickSenseLoading />; }
```

### Vue ya bina framework

```js
import QuickSenseLoader from 'quicksense-loader';

await QuickSenseLoader.wrap(fetch('/api/orders'), { label: 'Loading orders' });
```

`wrap` kaam fail hone par bhi loader hata deta hai. Haath se chalana ho:

```js
QuickSenseLoader.show({ label: 'Uploading', size: 140 });
QuickSenseLoader.progress(50);
QuickSenseLoader.hide();
```

## 3. Saare options

| Kya | Script tag | React | `show` / `wrap` | Values |
|---|---|---|---|---|
| Size | `data-size` | `size` | `size` | `140`, `30vw`, `sm`, `md`, `lg` |
| Text | `data-text` | `text` | `label` | Kuch bhi. Khaali `""` = text nahi |
| Background | `data-background` | `background` | `background` | `site` (website ka apna, default), `none` (aar-paar), `season`, `#ffffff` |
| Seasonal effect | `data-effects` | `effects` | `effects` | `logo` (default), `full`, `off` |
| Progress | `data-progress="page"` | `progress` | `progress` | Script tag: page ka asli load. Baaki: 0 se 100 |
| Season | `data-season` | `season` | `season` | `auto` (default), `original`, `winter`, `spring`, `summer`, `monsoon`, `autumn`, `newyear` |
| Festival logo | `data-festivals` | - | - | `on` (default), `off` = New Year jaise festival logo nahi, sirf season wale |
| Light / dark | `data-theme` | `theme` | `theme` | `auto` (default), `light`, `dark` |
| Apna logo | `data-logo` | `logo` | `logo` | Transparent PNG, WebP ya SVG ka address |
| Kam se kam samay | `data-min-duration` | `minDuration` | `minDuration` | Milliseconds, default `1200` |
| Zyada se zyada samay | `data-max-duration` | - | - | Milliseconds, default `15000`. Sirf `data-auto` ke saath |

Progress ho to logo ki 4 khidkiyan 25, 50, 75 aur 100% par ek-ek karke jalti hain.

**Khud band karna:** `data-auto="manual"` likho, phir taiyaar hone par `QuickSenseLoader.hide()`. 15 second baad phir bhi hat jaayega.

**Poori site ke liye ek jagah settings:**

```js
QuickSenseLoader.configure({ size: 140, text: 'Loading', effects: 'off' });
```

**Page ke andar chhota loader** (bina React):

```html
<qs-loader mark-only size="72"></qs-loader>
```

**Alag screen par alag size, CSS se:**

```css
qs-loader { --qs-size: 120px }
@media (min-width: 1024px) { qs-loader { --qs-size: 180px } }
```

CSS se ye bhi: `--qs-text` (text ka rang), `--qs-font`, `--qs-z`.

## 4. Season aur naya logo

| Season | Kab | Logo | Mahaul |
|---|---|---|---|
| winter | 15 Nov - 14 Feb | Winter | Snow, topi girti hai |
| spring | 15 Feb - 31 Mar | Original | Pankhudiyan |
| summer | 1 Apr - 30 Jun | Summer | Straw hat udkar aati hai, cord par pattiyan ugti hain, sooraj nikalta hai |
| monsoon | 1 Jul - 30 Sep | Monsoon | Chhata khulta hai, boondein cord par girti hain, baarish chhate par ruk jaati hai |
| autumn | 1 Oct - 14 Nov | Original | Patte |
| **newyear** (festival) | 26 Dec 2026 - 7 Jan 2027 | New Year 2027 | Aatishbaazi, bow bandhta hai, confetti |

New Year 26 Dec se 7 Jan tak winter ki jagah aata hai, phir winter apne aap wapas. Kisi site par nahi chahiye to:

```html
<script src="/quicksense-loader.js" data-auto data-festivals="off"></script>
```

React, Next.js ya Vue mein: `QuickSenseLoader.configure({ festivals: 'off' })`. `season="newyear"` likhne se ye kisi bhi din dikh jaata hai.

Topi par 2027 likha hai, isliye ye sirf isi saal chalta hai. Agle saal naya logo `Logo/New Year logo/` mein daalo, phir `tools/make-assets.mjs` aur `src/seasons.js` mein file aur dates badlo.

Festival jodna ho to ye loader ki script ke baad chalao. Dates ke beech apne aap lagega. `10-25` har saal, `2027-10-25` sirf us saal. `festival: true` likhne par `festivals: 'off'` use bhi band karta hai:

```js
QuickSenseLoader.addSeason('diwali', {
  logo: '/logos/diwali.png', from: '10-25', to: '11-10',
  bg: '#FFF1D6', particle: 'ember', colors: ['#F2A100', '#D9480F'],
});
```

`particle`: `snow`, `petal`, `rain`, `shower` (baarish jo logo ke chhate par ruk jaati hai), `leaf`, `ember`, `confetti`, `mote` (upar uthte sunehre kan), `none`. `scene`: `sun`, `puddle`. Aisa logo ek hi piece mein animate hota hai.

**Sabhi sites par hamesha ke liye** badalna ho to `src/seasons.js` badlo, phir neeche wale steps.

## 5. Loader badalna aur naya version

```
npm install
npm run bundle
npm test
```

`Logo/` ki file badli ho to `npm run bundle` se pehle `npm run assets`. `dist` ko bhi commit karo, websites wahi use karti hain. Phir naya tag banao (`v1.2.1`) aur websites mein version badlo.

| Folder | Kya hai |
|---|---|
| `dist/` | Websites ke liye taiyaar files |
| `src/` | Asli code, `seasons.js` mein dates aur rang |
| `demo/` | Settings chunne aur code copy karne ka page |
| `Logo/` | Original logo files |
