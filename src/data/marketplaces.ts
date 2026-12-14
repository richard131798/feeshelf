export type MarketplaceId =
  | 'ebay'
  | 'etsy'
  | 'poshmark'
  | 'mercari'
  | 'depop'
  | 'amazon'
  | 'shopify';

export interface MarketplaceSpec {
  id: MarketplaceId;
  slug: string;
  calcPath: string;
  name: string;
  shortName: string;
  officialUrl: string;
  officialPolicyUrl: string;
  officialPolicyLabel: string;
  accentColor: string;
  badgeText: string;
  headlineRate: string;
  listingFeeUsd: number;
  commissionPct: number;
  paymentPct: number;
  paymentFixedUsd: number;
  taxesIncludedInFeeBase: boolean;
  shippingIncludedInFeeBase: boolean;
  optionalAdPct: number;
  optionalAdLabel: string;
  monthlySubUsd: number;
  payoutSpeed: string;
  trafficModel: string;
  hiddenTrapLabel: string;
  hiddenTrapDetail: string;
  bestFor: string;
  whoShouldSkip: string;
  uniqueIntro: string;
  categoryNotes: { category: string; rate: string; note: string }[];
  faqs: { q: string; a: string }[];
}

export interface FeeInput {
  salePrice: number;
  buyerShipping: number;
  sellerShippingCost: number;
  cogs: number;
  salesTaxPct: number;
  adRatePct?: number;
  etsyOffsiteAds?: boolean;
  amazonProPlan?: boolean;
  poshmarkBuyerPaysShip?: boolean;
  ebayCategory?: 'standard' | 'sneakers150' | 'books' | 'guitars';
  monthlyOrders?: number;
}

export interface FeeLineItem {
  label: string;
  amount: number;
  note?: string;
}

export interface MarketplaceResult {
  marketplace: MarketplaceSpec;
  grossCollected: number; // item + buyerShipping
  buyerTotalWithTax: number; // item + buyerShipping + salesTax
  salesTaxAmount: number;
  totalFees: number;
  effectiveFeePct: number; // totalFees / grossCollected * 100
  taxFeeDrag: number; // extra fee paid solely because platform taxes sales tax
  netPayout: number; // grossCollected - totalFees - sellerShippingCost
  netProfit: number; // netPayout - cogs
  profitMarginPct: number; // netProfit / grossCollected * 100
  roiPct: number; // netProfit / (cogs + sellerShippingCost) * 100
  breakEvenPrice: number; // minimum salePrice to reach $0 netProfit
  targetPriceForNet: (targetProfit: number) => number;
  breakdown: FeeLineItem[];
}

export const DATA_AUDIT_DATE = '2026-Q4';

export const MARKETPLACES: MarketplaceSpec[] = [
  {
    id: 'depop',
    slug: 'depop',
    calcPath: '/depop-fee-calculator/',
    name: 'Depop (US)',
    shortName: 'Depop',
    officialUrl: 'https://www.depop.com/sell/',
    officialPolicyUrl: 'https://depophelp.zendesk.com/hc/en-gb/articles/360001791127-Selling-fees',
    officialPolicyLabel: 'Depop Official Selling Fees Policy',
    accentColor: '#EF4444',
    badgeText: '0% Seller Fee (US)',
    headlineRate: '0% selling + 3.3% + $0.45 processing',
    listingFeeUsd: 0,
    commissionPct: 0,
    paymentPct: 3.3,
    paymentFixedUsd: 0.45,
    taxesIncludedInFeeBase: true,
    shippingIncludedInFeeBase: true,
    optionalAdPct: 8,
    optionalAdLabel: 'Boosted Listings (+8%)',
    monthlySubUsd: 0,
    payoutSpeed: '2–3 business days post-delivery',
    trafficModel: 'Gen-Z & vintage streetwear discovery feed',
    hiddenTrapLabel: '8% Boosted Listings & tax-inclusive processing',
    hiddenTrapDetail:
      'While US Depop dropped its 10% seller fee to 0%, turning on Boosted Listings adds an 8% fee on item + shipping (plus the 3.3% + $0.45 processing fee applies to buyer sales tax too).',
    bestFor: 'Vintage streetwear, Y2K apparel, and $25–$120 fashion flips where Poshmark’s 20% fee eats your margin.',
    whoShouldSkip:
      'Skip Depop if you sell consumer electronics, auto parts, or heavy home goods — buyer demand is overwhelmingly fashion-skewed and Boosted Listings (8%) erode margins on slow-moving non-apparel SKUs.',
    uniqueIntro:
      'US Depop sellers keep more cash per apparel sale than on Poshmark, Mercari, or eBay because Depop shifted its marketplace fee onto buyers in 2024 and maintained 0% standard selling fees through 2026. On a $60 hoodie with 8% sales tax, Depop deducts only $2.59 in Depop Payments processing (4.3% effective) compared to $12.00 on Poshmark (20.0%) — saving $9.41 on a single order.',
    categoryNotes: [
      { category: 'All US Standard Listings', rate: '0% + 3.3% + $0.45', note: 'Payment processing applies to item + shipping + buyer tax.' },
      { category: 'US Boosted Listings (Optional)', rate: '8.0% + 3.3% + $0.45', note: 'Charged only if the buyer clicks a Boosted tile within 28 days.' },
      { category: 'UK / Non-US Sellers', rate: '0% (UK) / 10% (ROW)', note: 'This model defaults to US Depop Payments (3.3% + $0.45).' },
    ],
    faqs: [
      {
        q: 'Does Depop really charge 0% selling fees in the US in 2026?',
        a: 'Yes. US Depop listings created after July 15, 2024 carry a 0% selling commission. Sellers still pay the Depop Payments processing fee of 3.3% + $0.45 on the total transaction (including shipping and sales tax), plus 8% only if you opt into Boosted Listings.',
      },
      {
        q: 'How much more do I keep selling a $50 item on Depop vs Poshmark?',
        a: 'On a $50 apparel sale (assuming buyer pays shipping and 8% sales tax), Depop deducts about $2.23 in processing fees, while Poshmark takes $10.00 (20%). You keep $7.77 more per item on Depop.',
      },
    ],
  },
  {
    id: 'shopify',
    slug: 'shopify',
    calcPath: '/shopify-fee-calculator/',
    name: 'Shopify Basic',
    shortName: 'Shopify',
    officialUrl: 'https://www.shopify.com/pricing',
    officialPolicyUrl: 'https://www.shopify.com/pricing',
    officialPolicyLabel: 'Shopify Official US Pricing Schedule',
    accentColor: '#00875A',
    badgeText: 'Lowest Per-Order Fee',
    headlineRate: '2.9% + $0.30 (+ $39/mo sub)',
    listingFeeUsd: 0,
    commissionPct: 0,
    paymentPct: 2.9,
    paymentFixedUsd: 0.3,
    taxesIncludedInFeeBase: true,
    shippingIncludedInFeeBase: true,
    optionalAdPct: 0,
    optionalAdLabel: 'External Ad / CAC %',
    monthlySubUsd: 39,
    payoutSpeed: '2 business days via Shopify Payments',
    trafficModel: 'Zero built-in search traffic (owned audience / ads)',
    hiddenTrapLabel: '$39/mo fixed sub + 2% third-party gateway penalty',
    hiddenTrapDetail:
      'Shopify’s 2.9% + $0.30 card rate looks tiny, but at 5 orders/month the $39 Basic subscription adds $7.80/order overhead — and using PayPal/external gateways without Shopify Payments triggers an extra 2.0% fee.',
    bestFor: 'Repeat-customer brands, TikTok/IG creators, and sellers clearing 25+ orders/month who drive their own traffic.',
    whoShouldSkip:
      'Skip Shopify if you sell fewer than 10 one-off items per month without an existing audience — paying $39/mo plus paid-ad acquisition cost loses to zero-subscription marketplaces like eBay, Depop, or Mercari.',
    uniqueIntro:
      'Shopify Basic has the lowest variable transaction fee of any mainstream platform at 2.9% + $0.30 via Shopify Payments, which means a $100 order costs just $3.20 in processing fees before sales tax. The real trade-off is fixed monthly overhead ($39/mo monthly or $29/mo billed annually) plus customer acquisition cost, since Shopify gives you zero organic marketplace search traffic.',
    categoryNotes: [
      { category: 'Basic Plan (Shopify Payments US)', rate: '2.9% + $0.30 + $39/mo', note: '$29/mo if billed annually; 0% Shopify transaction fee.' },
      { category: 'Grow / Shopify Plan', rate: '2.7% + $0.30 + $105/mo', note: 'Break-even vs Basic requires ~$33,000/mo in card volume.' },
      { category: 'Third-Party Payment Gateway', rate: '+2.0% surcharge', note: 'Added on top of processor fees if Shopify Payments is disabled.' },
    ],
    faqs: [
      {
        q: 'At how many monthly orders does Shopify beat eBay or Etsy on fees?',
        a: 'On a $60 average order, Shopify saves roughly $6.50/order vs eBay and $4.20/order vs Etsy on pure transaction fees. You break even on the $39/mo Basic plan at 6–10 monthly organic orders, provided you are not paying $15+ per click in Meta/Google ads.',
      },
      {
        q: 'Does Shopify Payments charge 2.9% on sales tax and shipping?',
        a: 'Yes. Like Stripe and Square, card network processing applies to the full gross amount charged to the customer’s credit card, including shipping and collected sales tax.',
      },
    ],
  },
  {
    id: 'mercari',
    slug: 'mercari',
    calcPath: '/mercari-fee-calculator/',
    name: 'Mercari (US)',
    shortName: 'Mercari',
    officialUrl: 'https://www.mercari.com/sell/',
    officialPolicyUrl: 'https://www.mercari.com/us/help_center/topics/account/policies/fees/',
    officialPolicyLabel: 'Mercari Official Fee Structure',
    accentColor: '#635BFF',
    badgeText: 'Flat 10% Seller Fee',
    headlineRate: '10.0% flat selling fee ($0 ACH payout)',
    listingFeeUsd: 0,
    commissionPct: 10.0,
    paymentPct: 0,
    paymentFixedUsd: 0,
    taxesIncludedInFeeBase: false,
    shippingIncludedInFeeBase: true,
    optionalAdPct: 0,
    optionalAdLabel: 'Promote Price Drop %',
    monthlySubUsd: 0,
    payoutSpeed: '3 days post-rating ($0 ACH / $2 Instant)',
    trafficModel: 'General US reseller marketplace (app-first)',
    hiddenTrapLabel: '10% applies to buyer-paid shipping + 3.6% buyer fee friction',
    hiddenTrapDetail:
      'Mercari simplified back to a flat 10% seller fee (excluding sales tax), with $0 ACH direct deposit — but buyers pay a 3.6% Buyer Protection fee at checkout, which can dampen conversion on commodity SKUs.',
    bestFor: 'Collectibles, toys, mid-tier electronics, and everyday household flips under $250 where eBay’s 13.6% feels steep.',
    whoShouldSkip:
      'Skip Mercari for heavy/oversized items over 20 lbs or niche B2B parts — eBay’s search volume is 10x larger and handles calculated dimensional freight far better.',
    uniqueIntro:
      'Mercari’s current flat 10% selling fee is one of the cleanest fee structures in US resale: zero listing fee, zero payment processing add-on, zero tax-on-fee drag, and free ACH direct deposits. On a $60 item with free shipping, Mercari takes exactly $6.00 — $3.13 less than eBay Standard and $6.00 less than Poshmark.',
    categoryNotes: [
      { category: 'Standard Selling Fee (All Categories)', rate: '10.0% flat', note: 'Applies to item price plus buyer-paid shipping (excludes sales tax).' },
      { category: 'Direct Deposit Payout (ACH)', rate: '$0.00', note: 'Free standard bank transfer; Instant Pay costs $2.00 per transfer.' },
      { category: 'Buyer Protection Fee (Buyer-Paid)', rate: '3.6%', note: 'Paid by buyer at checkout, not deducted from seller payout.' },
    ],
    faqs: [
      {
        q: 'Does Mercari charge sellers a payment processing fee in 2026?',
        a: 'No. Mercari bundles payment processing into its flat 10% selling fee and restored free $0 ACH direct deposit transfers. Only optional Instant Pay carries a $2 flat fee.',
      },
      {
        q: 'Does Mercari charge its 10% fee on sales tax?',
        a: 'No. Unlike eBay and Etsy, Mercari calculates its 10% selling fee on the item price plus buyer-paid shipping — not on state sales tax.',
      },
    ],
  },
  {
    id: 'etsy',
    slug: 'etsy',
    calcPath: '/etsy-fee-calculator/',
    name: 'Etsy (US)',
    shortName: 'Etsy',
    officialUrl: 'https://www.etsy.com/sell',
    officialPolicyUrl: 'https://www.etsy.com/legal/fees/',
    officialPolicyLabel: 'Etsy Official Fees & Payments Policy',
    accentColor: '#F56400',
    badgeText: 'Handmade & Vintage',
    headlineRate: '6.5% + 3% + $0.45 (+12–15% Offsite Ads)',
    listingFeeUsd: 0.2,
    commissionPct: 6.5,
    paymentPct: 3.0,
    paymentFixedUsd: 0.25,
    taxesIncludedInFeeBase: true,
    shippingIncludedInFeeBase: true,
    optionalAdPct: 15,
    optionalAdLabel: 'Offsite Ads (15% / 12%)',
    monthlySubUsd: 0,
    payoutSpeed: 'Daily / Weekly bank deposit',
    trafficModel: 'High-intent handmade, digital & personalized search',
    hiddenTrapLabel: 'Mandatory 12%–15% Offsite Ads + $0.20 listing renewals',
    hiddenTrapDetail:
      'Standard Etsy fees look like ~10.5% ($0.20 listing + 6.5% transaction + 3%+$0.25 processing on tax-incl total), but any sale attributed to an Offsite Ad adds an extra 15% (12% mandatory once you pass $10k/yr), pushing effective fees to 22%–26%.',
    bestFor: 'Handmade gifts, digital printables, custom engravings, and vintage goods with 60%+ gross margins.',
    whoShouldSkip:
      'Skip Etsy if you resell mass-produced retail arbitrage items (violates Etsy policy) or sell low-margin $8 physical goods where $0.45 in fixed fees plus Offsite Ads wipe out profit.',
    uniqueIntro:
      'Etsy stacks three separate fee layers on every US order: a $0.20 listing fee, a 6.5% transaction fee on item + shipping, and a 3.0% + $0.25 Etsy Payments processing fee calculated on the tax-inclusive total. Without Offsite Ads, a $60 order runs roughly $6.28 (10.5%); if an Offsite Ad click converts that buyer, fees jump to $15.28 (25.5%) overnight.',
    categoryNotes: [
      { category: 'Standard Organic Sale (US)', rate: '$0.20 + 6.5% + 3% + $0.25', note: 'Processing 3% + $0.25 applies to item + shipping + sales tax.' },
      { category: 'Offsite Ads (< $10k/yr shop)', rate: '+15.0% (opt-out allowed)', note: 'Applies to item + shipping, capped at $100 per order.' },
      { category: 'Offsite Ads (>= $10k/yr shop)', rate: '+12.0% (mandatory)', note: 'Cannot be disabled once trailing 12-month revenue hits $10,000.' },
    ],
    faqs: [
      {
        q: 'Why is my real Etsy fee higher than 9.5%?',
        a: 'Three reasons: $0.20 listing + $0.25 payment fixed fees hit small orders hard (adding 3% on a $15 item), the 3% payment fee applies to buyer sales tax too, and Offsite Ads add 12%–15% whenever a buyer arrives from a Google/Meta ad Etsy bought on your behalf.',
      },
      {
        q: 'Can I turn off Etsy Offsite Ads?',
        a: 'Only if your shop has generated less than $10,000 USD in the past 365 days. Once you cross $10,000, Offsite Ads become mandatory at the reduced 12% rate (capped at $100 per order).',
      },
    ],
  },
  {
    id: 'ebay',
    slug: 'ebay',
    calcPath: '/ebay-fee-calculator/',
    name: 'eBay (US)',
    shortName: 'eBay',
    officialUrl: 'https://www.ebay.com/sellercenter',
    officialPolicyUrl: 'https://www.ebay.com/help/selling/fees-credits-invoices/selling-fees?id=4822',
    officialPolicyLabel: 'eBay Official US Selling Fees Schedule',
    accentColor: '#0064D2',
    badgeText: 'Largest Resale Traffic',
    headlineRate: '13.6% + $0.40 on item + shipping + tax',
    listingFeeUsd: 0,
    commissionPct: 13.6,
    paymentPct: 0,
    paymentFixedUsd: 0.4,
    taxesIncludedInFeeBase: true,
    shippingIncludedInFeeBase: true,
    optionalAdPct: 5,
    optionalAdLabel: 'Promoted Listings (+5% est.)',
    monthlySubUsd: 0,
    payoutSpeed: '1–2 business days (Managed Payments)',
    trafficModel: 'Massive global buyer search (130M+ active buyers)',
    hiddenTrapLabel: '13.6% charged on buyer sales tax + Promoted Listings tax',
    hiddenTrapDetail:
      'eBay applies its 13.6% Final Value Fee to the ENTIRE buyer checkout total — item price, buyer-paid shipping, AND state sales tax. In an 8.5% tax state, effective fee on a $100 sale jumps from 14.0% to 15.16% before Promoted Listings.',
    bestFor: 'Used electronics, auto parts, collectibles, cameras, niche tools, and sneakers ($150+ at 8% FVF) needing fast global sell-through.',
    whoShouldSkip:
      'Skip eBay for low-ticket $10–$20 fast-fashion clothes if you have to pay 8%+ Promoted Listings to get impressions — Depop (0% US seller fee) or Poshmark bundles preserve more cash.',
    uniqueIntro:
      'eBay’s standard US Final Value Fee in 2026 sits at 13.6% plus $0.40 per order (on orders over $10) for most categories, with steep discounts on authenticated sneakers ($150+ at 8%) and guitars (6.7%) and higher rates on books/media (15.3%). The single biggest margin surprise is eBay’s fee base: because the 13.6% rate is calculated on item + shipping + buyer sales tax, sellers routinely pay 15%+ of their actual item revenue.',
    categoryNotes: [
      { category: 'Most Categories (Standard)', rate: '13.6% + $0.40', note: '$0.30 fixed fee if total order is $10.00 or less.' },
      { category: 'Athletic Shoes / Sneakers ($150+)', rate: '8.0% + $0.40', note: 'Drops to 8% when item price is $150+ (no Store required).' },
      { category: 'Books, Movies & Music', rate: '15.3% + $0.40', note: 'Higher FVF bracket; watch margins on sub-$15 paperbacks.' },
      { category: 'Guitars & Basses', rate: '6.7% + $0.40', note: 'One of eBay’s lowest-fee high-ticket niches (up to $7,500).' },
    ],
    faqs: [
      {
        q: 'Why does eBay charge a Final Value Fee on sales tax?',
        a: 'Under eBay Managed Payments, the Final Value Fee applies to the total amount of the sale — defined as item price, shipping/handling, and any applicable sales tax collected by eBay. In a 9% sales tax state, that adds ~1.22% to your real effective fee rate.',
      },
      {
        q: 'Is an eBay Basic Store ($21.95/mo annual) worth it for lower fees?',
        a: 'A Basic Store trims standard Final Value Fees by roughly 0.9% (e.g., 13.6% down to 12.7% in many categories) and adds 1,000 free listings. You break even on the subscription at roughly $2,500/month in gross sales.',
      },
    ],
  },
  {
    id: 'amazon',
    slug: 'amazon',
    calcPath: '/amazon-fee-calculator/',
    name: 'Amazon (US)',
    shortName: 'Amazon',
    officialUrl: 'https://sell.amazon.com/pricing',
    officialPolicyUrl: 'https://sell.amazon.com/pricing',
    officialPolicyLabel: 'Amazon US Referral & Selling Plan Schedule',
    accentColor: '#FF9900',
    badgeText: 'Highest Buyer Intent',
    headlineRate: '15.0% referral (+ $0.99 Individual / $39.99 Pro)',
    listingFeeUsd: 0.99,
    commissionPct: 15.0,
    paymentPct: 0,
    paymentFixedUsd: 0,
    taxesIncludedInFeeBase: false,
    shippingIncludedInFeeBase: true,
    optionalAdPct: 0,
    optionalAdLabel: 'Amazon PPC ACoS %',
    monthlySubUsd: 0,
    payoutSpeed: 'Bi-weekly (14-day rolling settlement)',
    trafficModel: 'Dominant US product-search intent (Prime buyers)',
    hiddenTrapLabel: '$0.99 Individual fee + FBA storage/return processing drag',
    hiddenTrapDetail:
      'Individual sellers pay $0.99 per unit on top of the 15% referral fee (break-even vs the $39.99/mo Pro plan is exactly 41 units/month). Referral fees apply to item + buyer-paid shipping, and FBA adds $3.22–$6.50+ per unit in pick-and-pack.',
    bestFor: 'Replenishable branded products, books, beauty, and accessories selling 40+ units/month on Professional Plan.',
    whoShouldSkip:
      'Skip Amazon for one-of-a-kind vintage clothing, handmade items without UPCs, or low-volume casual reselling under 20 units/mo — gating restrictions, return rates, and $0.99 per-item fees crush solo resellers.',
    uniqueIntro:
      'Amazon charges a 15% referral fee across most consumer categories (8% on PCs/consumer electronics, 17% on apparel over $20), calculated on item price plus buyer-paid shipping (excluding sales tax). Solo sellers on the Individual plan also pay $0.99 per unit sold, making the $39.99/mo Professional plan cheaper the moment you pass 40 units per month.',
    categoryNotes: [
      { category: 'Most Categories (Home, Toys, Kitchen)', rate: '15.0% ($0.30 min)', note: 'Applied to item price + buyer shipping; excludes sales tax.' },
      { category: 'Consumer Electronics & PC', rate: '8.0%', note: 'Lowest major referral tier, though return rates run higher.' },
      { category: 'Individual vs Professional Plan', rate: '$0.99/unit vs $39.99/mo', note: 'Switch to Professional Plan at exactly 41 orders/month.' },
    ],
    faqs: [
      {
        q: 'When should I upgrade from Amazon Individual ($0.99/item) to Professional ($39.99/mo)?',
        a: 'Pure math puts the break-even at 40.4 orders per month ($39.99 / $0.99). If you consistently sell 41+ units/month — or need Buy Box eligibility and Sponsored Products ads — Professional pays for itself immediately.',
      },
      {
        q: 'Does Amazon charge its 15% referral fee on sales tax?',
        a: 'No. Amazon excludes state sales tax collected via Marketplace Facilitator laws from the referral fee base, though it does include buyer-paid shipping and gift-wrap charges.',
      },
    ],
  },
  {
    id: 'poshmark',
    slug: 'poshmark',
    calcPath: '/poshmark-fee-calculator/',
    name: 'Poshmark (US)',
    shortName: 'Poshmark',
    officialUrl: 'https://poshmark.com/sell',
    officialPolicyUrl: 'https://support.poshmark.com/s/article/What-are-the-fees-for-selling-on-Poshmark',
    officialPolicyLabel: 'Poshmark Official Seller Fee Policy',
    accentColor: '#9F1239',
    badgeText: 'Flat 20% ($2.95 < $15)',
    headlineRate: '20.0% ($2.95 flat under $15) · Buyer pays label',
    listingFeeUsd: 0,
    commissionPct: 20.0,
    paymentPct: 0,
    paymentFixedUsd: 0,
    taxesIncludedInFeeBase: false,
    shippingIncludedInFeeBase: false,
    optionalAdPct: 0,
    optionalAdLabel: 'Offer Shipping Discount',
    monthlySubUsd: 0,
    payoutSpeed: '3 days post-delivery acceptance',
    trafficModel: 'Social closet sharing & branded women’s apparel',
    hiddenTrapLabel: 'Highest commission (20%) + Offer-to-Likers mandatory shipping discount',
    hiddenTrapDetail:
      'Poshmark’s 20% cut is the steepest in resale (and 29.5% on a $10 item due to the $2.95 floor). Worse, sending "Offer to Likers" forces a seller-paid shipping discount ($2.02–$7.97) directly out of your net payout.',
    bestFor: 'Heavy shoes, coats, and 3–5 lb bundles where Poshmark’s buyer-paid $7.97 USPS Priority label up to 5 lbs beats paying $12–$16 in seller shipping on eBay.',
    whoShouldSkip:
      'Skip Poshmark for lightweight $40–$200 streetwear or luxury accessories under 1 lb — paying 20% ($20 on a $100 item) vs Depop’s $3.75 or Mercari’s $10.00 gives away pure profit.',
    uniqueIntro:
      'Poshmark charges the highest headline commission of any major US marketplace: a flat $2.95 on sales under $15 and a flat 20% on every sale of $15 or more. Its sole mathematical redeeming feature is the buyer-paid $7.97 USPS Priority Mail label covering packages up to 5 lbs — which can beat eBay or Mercari on heavy boots, winter coats, and multi-item bundles.',
    categoryNotes: [
      { category: 'Sales Under $15.00', rate: '$2.95 flat', note: 'On a $10 sale, $2.95 equals a punishing 29.5% effective fee.' },
      { category: 'Sales $15.00 and Above', rate: '20.0% flat', note: 'No extra payment processing fee; excludes sales tax.' },
      { category: 'USPS Priority Label (Up to 5 lbs)', rate: '$7.97 buyer-paid', note: 'Seller pays $0 unless offering a shipping discount via OTL.' },
    ],
    faqs: [
      {
        q: 'When is Poshmark actually cheaper than eBay despite its 20% fee?',
        a: 'Mostly on heavy 2–5 lb items (boots, denim jackets, handbags) priced between $25 and $55 where offering free shipping on eBay would cost you $11–$15 in postage, whereas Poshmark buyers cover the $7.97 Priority Mail label.',
      },
      {
        q: 'Does Poshmark charge 20% on shipping or sales tax?',
        a: 'No. Poshmark calculates its 20% fee strictly on the final item sale price. However, any shipping discount you grant via Offer to Likers is deducted dollar-for-dollar from your earnings.',
      },
    ],
  },
];

export const MARKETPLACE_BY_ID: Record<MarketplaceId, MarketplaceSpec> = Object.fromEntries(
  MARKETPLACES.map((m) => [m.id, m])
) as Record<MarketplaceId, MarketplaceSpec>;

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function calculateMarketplaceFee(
  m: MarketplaceSpec,
  input: FeeInput
): MarketplaceResult {
  const salePrice = Math.max(0, Number(input.salePrice) || 0);
  const buyerShipping = Math.max(0, Number(input.buyerShipping) || 0);
  const sellerShippingCost = Math.max(0, Number(input.sellerShippingCost) || 0);
  const effectiveSellerShip =
    m.id === 'poshmark' && input.poshmarkBuyerPaysShip ? 0 : sellerShippingCost;
  const cogs = Math.max(0, Number(input.cogs) || 0);
  const salesTaxPct = Math.max(0, Math.min(15, Number(input.salesTaxPct) || 0));
  const adRatePct = Math.max(0, Math.min(30, Number(input.adRatePct) || 0));
  const monthlyOrders = Math.max(1, Number(input.monthlyOrders) || 20);

  const grossCollected = round2(salePrice + buyerShipping);
  const salesTaxAmount = round2(grossCollected * (salesTaxPct / 100));
  const buyerTotalWithTax = round2(grossCollected + salesTaxAmount);

  const breakdown: FeeLineItem[] = [];
  let totalFees = 0;
  let taxFeeDrag = 0;

  if (m.id === 'ebay') {
    let fvfPct = 13.6;
    let catLabel = 'Standard (13.6%)';
    if (input.ebayCategory === 'sneakers150' && salePrice >= 150) {
      fvfPct = 8.0;
      catLabel = 'Sneakers $150+ (8.0%)';
    } else if (input.ebayCategory === 'books') {
      fvfPct = 15.3;
      catLabel = 'Books & Media (15.3%)';
    } else if (input.ebayCategory === 'guitars') {
      fvfPct = 6.7;
      catLabel = 'Guitars & Basses (6.7%)';
    }
    const fixed = buyerTotalWithTax <= 10 ? 0.3 : 0.4;
    const fvf = round2(buyerTotalWithTax * (fvfPct / 100));
    taxFeeDrag = round2(salesTaxAmount * ((fvfPct + adRatePct) / 100));
    breakdown.push({
      label: `Final Value Fee — ${catLabel}`,
      amount: fvf,
      note: `Applied to item + shipping + ${salesTaxPct}% tax ($${buyerTotalWithTax.toFixed(2)})`,
    });
    breakdown.push({ label: 'Per-Order Fixed Fee', amount: fixed });
    totalFees = fvf + fixed;
    if (adRatePct > 0) {
      const adFee = round2(buyerTotalWithTax * (adRatePct / 100));
      breakdown.push({ label: `Promoted Listings (${adRatePct}%)`, amount: adFee });
      totalFees += adFee;
    }
  } else if (m.id === 'etsy') {
    const listing = 0.2;
    const txnFee = round2(grossCollected * 0.065);
    const payPctFee = round2(buyerTotalWithTax * 0.03);
    const payFixed = 0.25;
    taxFeeDrag = round2(salesTaxAmount * 0.03);
    breakdown.push({ label: 'Listing Fee', amount: listing });
    breakdown.push({ label: 'Transaction Fee (6.5%)', amount: txnFee, note: 'On item + shipping' });
    breakdown.push({
      label: 'Etsy Payments (3.0% + $0.25)',
      amount: round2(payPctFee + payFixed),
      note: `Applied to tax-inclusive $${buyerTotalWithTax.toFixed(2)}`,
    });
    totalFees = listing + txnFee + payPctFee + payFixed;
    if (input.etsyOffsiteAds) {
      const offsite = Math.min(100, round2(grossCollected * 0.15));
      breakdown.push({ label: 'Offsite Ads (15%, $100 cap)', amount: offsite });
      totalFees += offsite;
    } else if (adRatePct > 0) {
      const customAd = round2(grossCollected * (adRatePct / 100));
      breakdown.push({ label: `Etsy Ads Budget (${adRatePct}%)`, amount: customAd });
      totalFees += customAd;
    }
  } else if (m.id === 'poshmark') {
    const comm = salePrice < 15 ? 2.95 : round2(salePrice * 0.2);
    breakdown.push({
      label: salePrice < 15 ? 'Flat Fee (Under $15)' : 'Poshmark Commission (20%)',
      amount: comm,
      note: input.poshmarkBuyerPaysShip
        ? 'Buyer pays $7.97 USPS Priority label up to 5 lbs · $0 seller postage'
        : 'Item sale price only · excludes tax & buyer label',
    });
    totalFees = comm;
  } else if (m.id === 'mercari') {
    const comm = round2(grossCollected * 0.1);
    breakdown.push({
      label: 'Flat Selling Fee (10%)',
      amount: comm,
      note: 'Item + buyer shipping · $0 ACH direct deposit',
    });
    totalFees = comm;
  } else if (m.id === 'depop') {
    const payFee = round2(buyerTotalWithTax * 0.033 + 0.45);
    taxFeeDrag = round2(salesTaxAmount * 0.033);
    breakdown.push({ label: 'US Selling Fee', amount: 0, note: '0% standard US selling fee' });
    breakdown.push({
      label: 'Depop Payments (3.3% + $0.45)',
      amount: payFee,
      note: `Applied to tax-inclusive $${buyerTotalWithTax.toFixed(2)}`,
    });
    totalFees = payFee;
    if (adRatePct > 0) {
      const boost = round2(grossCollected * (adRatePct / 100));
      breakdown.push({ label: `Boosted / Ad Fee (${adRatePct}%)`, amount: boost });
      totalFees += boost;
    }
  } else if (m.id === 'amazon') {
    const refFee = Math.max(0.3, round2(grossCollected * 0.15));
    breakdown.push({
      label: 'Referral Fee (15%, $0.30 min)',
      amount: refFee,
      note: 'Item + buyer shipping · excludes sales tax',
    });
    totalFees = refFee;
    if (!input.amazonProPlan) {
      breakdown.push({ label: 'Individual Plan Per-Item Fee', amount: 0.99, note: '$0 on $39.99/mo Pro Plan' });
      totalFees += 0.99;
    } else {
      const subPerOrder = round2(39.99 / monthlyOrders);
      breakdown.push({
        label: `Pro Plan Share ($39.99 / ${monthlyOrders} orders)`,
        amount: subPerOrder,
      });
      totalFees += subPerOrder;
    }
    if (adRatePct > 0) {
      const ppc = round2(salePrice * (adRatePct / 100));
      breakdown.push({ label: `Amazon PPC ACoS (${adRatePct}%)`, amount: ppc });
      totalFees += ppc;
    }
  } else if (m.id === 'shopify') {
    const cardFee = round2(buyerTotalWithTax * 0.029 + 0.3);
    const subPerOrder = round2(39 / monthlyOrders);
    taxFeeDrag = round2(salesTaxAmount * 0.029);
    breakdown.push({
      label: 'Shopify Payments (2.9% + $0.30)',
      amount: cardFee,
      note: `Applied to tax-inclusive $${buyerTotalWithTax.toFixed(2)}`,
    });
    breakdown.push({
      label: `Basic Plan Share ($39 / ${monthlyOrders} orders)`,
      amount: subPerOrder,
      note: 'Drops to $1.45/order at 20 orders on annual ($29/mo)',
    });
    totalFees = cardFee + subPerOrder;
    if (adRatePct > 0) {
      const cac = round2(salePrice * (adRatePct / 100));
      breakdown.push({ label: `Paid Acquisition / Ad Spend (${adRatePct}%)`, amount: cac });
      totalFees += cac;
    }
  }

  totalFees = round2(totalFees);
  const netPayout = round2(grossCollected - totalFees - effectiveSellerShip);
  const netProfit = round2(netPayout - cogs);
  const effectiveFeePct = grossCollected > 0 ? round2((totalFees / grossCollected) * 100) : 0;
  const profitMarginPct = grossCollected > 0 ? round2((netProfit / grossCollected) * 100) : 0;
  const totalCostBasis = cogs + effectiveSellerShip;
  const roiPct = totalCostBasis > 0 ? round2((netProfit / totalCostBasis) * 100) : 0;

  const solveTargetPrice = (targetProfit: number): number => {
    let lo = 0;
    let hi = Math.max(100, (cogs + effectiveSellerShip + targetProfit) * 3 + 50);
    for (let i = 0; i < 36; i++) {
      const mid = (lo + hi) / 2;
      const test = evalQuickProfit(m, { ...input, salePrice: mid });
      if (test < targetProfit) lo = mid;
      else hi = mid;
    }
    return round2(hi);
  };

  return {
    marketplace: m,
    grossCollected,
    buyerTotalWithTax,
    salesTaxAmount,
    totalFees,
    effectiveFeePct,
    taxFeeDrag,
    netPayout,
    netProfit,
    profitMarginPct,
    roiPct,
    breakEvenPrice: solveTargetPrice(0),
    targetPriceForNet: solveTargetPrice,
    breakdown,
  };
}

function evalQuickProfit(m: MarketplaceSpec, input: FeeInput): number {
  const salePrice = Math.max(0, input.salePrice);
  const buyerShipping = Math.max(0, input.buyerShipping || 0);
  const sellerShippingCost = Math.max(0, input.sellerShippingCost || 0);
  const effectiveSellerShip =
    m.id === 'poshmark' && input.poshmarkBuyerPaysShip ? 0 : sellerShippingCost;
  const cogs = Math.max(0, input.cogs || 0);
  const taxMult = 1 + Math.max(0, input.salesTaxPct || 0) / 100;
  const adRate = Math.max(0, input.adRatePct || 0) / 100;
  const monthlyOrders = Math.max(1, input.monthlyOrders || 20);

  const gross = salePrice + buyerShipping;
  const taxGross = gross * taxMult;
  let fees = 0;
  if (m.id === 'ebay') {
    let pct = 0.136;
    if (input.ebayCategory === 'sneakers150' && salePrice >= 150) pct = 0.08;
    else if (input.ebayCategory === 'books') pct = 0.153;
    else if (input.ebayCategory === 'guitars') pct = 0.067;
    fees = taxGross * (pct + adRate) + (taxGross <= 10 ? 0.3 : 0.4);
  } else if (m.id === 'etsy') {
    fees = 0.2 + gross * 0.065 + taxGross * 0.03 + 0.25 + (input.etsyOffsiteAds ? Math.min(100, gross * 0.15) : gross * adRate);
  } else if (m.id === 'poshmark') {
    fees = salePrice < 15 ? 2.95 : salePrice * 0.2;
  } else if (m.id === 'mercari') {
    fees = gross * 0.1;
  } else if (m.id === 'depop') {
    fees = taxGross * 0.033 + 0.45 + gross * adRate;
  } else if (m.id === 'amazon') {
    fees = Math.max(0.3, gross * 0.15) + (input.amazonProPlan ? 39.99 / monthlyOrders : 0.99) + salePrice * adRate;
  } else if (m.id === 'shopify') {
    fees = taxGross * 0.029 + 0.3 + 39 / monthlyOrders + salePrice * adRate;
  }
  return gross - fees - effectiveSellerShip - cogs;
}

export function compareAllMarketplaces(input: FeeInput): MarketplaceResult[] {
  return MARKETPLACES.map((m) => calculateMarketplaceFee(m, input)).sort(
    (a, b) => b.netProfit - a.netProfit || a.totalFees - b.totalFees
  );
}

export function fmtUsd(n: number): string {
  const neg = n < 0;
  return `${neg ? '-$' : '$'}${Math.abs(n).toFixed(2)}`;
}
