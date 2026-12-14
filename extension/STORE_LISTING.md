# Chrome Web Store Listing — FeeShelf

## Store Listing Fields

- **Extension Name**: `FeeShelf — Multi-Marketplace Seller Fee & Profit Calculator`
- **Short Summary (124 / 132 chars)**: `Calculate 2026 reseller fees, sales-tax fee drag, and net profit margins across 7 major US online marketplaces in one click.`
- **Category**: `Productivity`
- **Language**: `English (United States)`
- **Homepage URL**: `https://feeshelf.com/extension/`
- **Support Email**: `team@feeshelf.com`
- **Privacy Policy URL**: `https://feeshelf.com/privacy/`

## Full Store Description

Stop losing hidden margin to sales-tax fee drag, Offsite Ads, and outdated fee percentages.

**FeeShelf** lets resellers, handmade creators, and e-commerce sellers compare exact 2026 net payout and break-even pricing across **all 7 major US marketplaces** in a single click — directly from any active product listing tab.

### What FeeShelf Calculates (Updated 2026 US Schedules)
- **Depop (US)**: 0% standard US selling fee + 3.3% + $0.45 Depop Payments (including sales tax)
- **Shopify Basic**: 2.9% + $0.30 Shopify Payments + per-order share of $39/mo Basic plan
- **Mercari (US)**: 10.0% flat selling fee on item + buyer shipping ($0 ACH payout, excludes sales tax)
- **Etsy (US)**: $0.20 listing + 6.5% transaction + 3.0% + $0.25 Etsy Payments on tax-inclusive total + 1-click 15% Offsite Ads toggle
- **eBay (US)**: 13.6% + $0.40 Final Value Fee calculated on item + shipping + buyer sales tax (plus 8% Sneakers $150+ toggle)
- **Amazon (US)**: 15.0% referral fee ($0.30 min) + $0.99 Individual fee or $39.99/mo Professional Plan toggle
- **Poshmark (US)**: 20.0% commission ($2.95 flat under $15), excluding buyer-paid shipping and sales tax

### Key Features
- **1-Click Active-Tab Price Reader**: Open FeeShelf while viewing an eBay, Etsy, Poshmark, Mercari, Depop, Amazon, or Shopify listing to auto-fill the item price and highlight your current marketplace.
- **Forward Profit & Reverse Target-Net Modes**: Switch between "What do I pocket at $60?" and "What minimum price must I list at to net $25 profit?"
- **Real Sales-Tax Fee Drag**: Models the hidden 1%–1.5% extra fee charged when platforms apply percentages to state sales tax.
- **100% Local & Zero Tracking**: Runs entirely inside your browser popup with zero telemetry, zero cookies, zero accounts, and zero background scripts.

---

## Single Purpose Statement (For Chrome Web Store Review)

FeeShelf calculates and compares seller marketplace fees, break-even prices, and net profit margins across seven US e-commerce marketplaces using the active listing price or user-entered numbers inside the extension popup.

## Permission Justifications

### `activeTab`
Used exclusively when the user explicitly clicks the FeeShelf toolbar icon to read the current page's product listing price and marketplace hostname (e.g., eBay, Etsy, Poshmark, Mercari, Depop, Amazon, or Shopify) so the popup can pre-fill the Sale Price input. FeeShelf never accesses tabs in the background and does not request `<all_urls>` or broad host permissions.

### `scripting`
Used strictly with `chrome.scripting.executeScript` on the single `activeTab` at the moment the user opens the popup to run `content-extract.js` and read public product price DOM nodes / Schema.org `Product` metadata. No DOM modifications are performed, no remote scripts are loaded, and no data leaves the user's browser.

## Privacy Practices & Data Certification

- **Does this extension collect or transmit user data?** **No.**
- **Remote code execution**: **None.** All fee formulas and scripts are bundled inside the extension package.
- **Analytics / Telemetry**: **None.** The extension makes zero network requests on its own; external navigation occurs only if the user clicks a result row or the "Open Full Breakdown on FeeShelf.com" link.
- **Cookies / Authentication**: **None.**

## Reviewer Verification Steps

1. Install the unpacked extension or CRX package.
2. Visit any public eBay, Etsy, Poshmark, Mercari, Depop, Amazon, or Shopify product listing page.
3. Click the **FeeShelf** toolbar icon. Verify the popup auto-detects the listing price and displays ranked net profit across all 7 marketplaces.
4. Edit COGS, Seller Shipping, or toggle **Target Net** mode and verify instant local recalculation with zero network requests in DevTools.
5. Open a `chrome://extensions` or new tab and click the FeeShelf icon; verify graceful fallback to manual mode with zero console errors.

---

## Multi-Store Asset Inventory (Chrome Web Store · Edge Add-ons · Firefox AMO)

| Store | Registration Fee | Package ZIP | Promo Assets |
|---|---|---|---|
| **Microsoft Edge Add-ons (DR 96)** | **\$0 Free** (no card) | `public/downloads/feeshelf-chrome-extension.zip` | `cws-promo-1280x800.png`, `cws-promo-reverse-1280x800.png`, `cws-small-promo-440x280.png`, `icons/icon128.png` |
| **Firefox Add-ons / AMO (DR 97)** | **\$0 Free** (no card) | `public/downloads/feeshelf-firefox-extension.zip` (includes `gecko.id: feeshelf@feeshelf.com` + `data_collection_permissions: ["none"]`) | `cws-promo-1280x800.png`, `cws-promo-reverse-1280x800.png`, `icons/icon128.png` |
| **Chrome Web Store (DR 97)** | \$5 one-time (20 items) | `public/downloads/feeshelf-chrome-extension.zip` | `cws-promo-1280x800.png`, `cws-promo-reverse-1280x800.png`, `cws-small-promo-440x280.png`, `icons/icon128.png` |

### Edge Add-ons Quick Notes (`partner.microsoft.com/en-us/dashboard/microsoftedge/overview`)
- **Category**: `Productivity` (or `Shopping`)
- **Website URL**: `https://feeshelf.com/` · **Privacy Policy URL**: `https://feeshelf.com/privacy/` · **Support Email**: `team@feeshelf.com`
- **Notes for certification**: Paste the 5-step Reviewer Verification Steps above and note `Zero remote code, zero telemetry, activeTab + scripting only`.

### Firefox AMO Quick Notes (`addons.mozilla.org/developers/addon/submit/distribution`)
- **Distribution**: `On this site` (listed on AMO) · **Compatible with**: `Firefox` (Desktop)
- **Source code prompt**: Select **No** (all JS/CSS/HTML inside ZIP is clean, unminified, human-readable vanilla source).
- **License**: `All Rights Reserved` or `MIT` · **Homepage**: `https://feeshelf.com/` · **Support Email**: `team@feeshelf.com`

