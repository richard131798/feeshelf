import {
  DATA_AUDIT_DATE,
  MARKETPLACES,
  MARKETPLACE_BY_ID,
  calculateMarketplaceFee,
  fmtUsd,
  type MarketplaceId,
} from './marketplaces';

export interface GuideTable {
  caption: string;
  headers: string[];
  rows: string[][];
  footnote?: string;
}

export interface GuideSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: GuideTable;
  callout?: {
    tone: 'indigo' | 'emerald' | 'coral';
    title: string;
    body: string;
  };
}

export interface GuideRecord {
  slug: string;
  title: string;
  shortTitle: string;
  metaTitle: string;
  metaDescription: string;
  category: string;
  readMinutes: number;
  updatedLabel: string;
  auditDate: string;
  keyTakeaway: string;
  frontProof: string;
  heroMetrics: { label: string; value: string; note: string }[];
  sections: GuideSection[];
  walkAwayTitle: string;
  walkAwayBullets: string[];
  faqs: { q: string; a: string }[];
  relatedMarketplaces: MarketplaceId[];
  relatedComparisons: string[];
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

// ---------- Precomputed SSOT Data for Guide 1 (eBay Tax Trap) ----------
const g1TaxLevels = [0, 6, 8, 10.25] as const;
const g1Rows60 = g1TaxLevels.map((tax) => {
  const org = calculateMarketplaceFee(MARKETPLACE_BY_ID.ebay, {
    salePrice: 60,
    buyerShipping: 0,
    sellerShippingCost: 6,
    cogs: 0,
    salesTaxPct: tax,
  });
  const prom = calculateMarketplaceFee(MARKETPLACE_BY_ID.ebay, {
    salePrice: 60,
    buyerShipping: 0,
    sellerShippingCost: 6,
    cogs: 0,
    salesTaxPct: tax,
    adRatePct: 5,
  });
  return { tax, org, prom };
});
const g1Rows150 = g1TaxLevels.map((tax) => {
  const org = calculateMarketplaceFee(MARKETPLACE_BY_ID.ebay, {
    salePrice: 150,
    buyerShipping: 0,
    sellerShippingCost: 6,
    cogs: 0,
    salesTaxPct: tax,
  });
  const prom = calculateMarketplaceFee(MARKETPLACE_BY_ID.ebay, {
    salePrice: 150,
    buyerShipping: 0,
    sellerShippingCost: 6,
    cogs: 0,
    salesTaxPct: tax,
    adRatePct: 5,
  });
  return { tax, org, prom };
});
const g1CatRows = (
  [
    ['Standard (Most Categories)', 'standard', 150],
    ['Books, Movies & Music', 'books', 150],
    ['Authenticated Sneakers ($150+)', 'sneakers150', 150],
    ['Guitars & Basses', 'guitars', 150],
  ] as const
).map(([label, cat, price]) => {
  const res = calculateMarketplaceFee(MARKETPLACE_BY_ID.ebay, {
    salePrice: price,
    buyerShipping: 0,
    sellerShippingCost: 6,
    cogs: 0,
    salesTaxPct: 8,
    ebayCategory: cat,
  });
  return [label, fmtUsd(res.totalFees), `${res.effectiveFeePct.toFixed(2)}%`, fmtUsd(res.taxFeeDrag), fmtUsd(res.netPayout)];
});

// ---------- Precomputed SSOT Data for Guide 2 (Etsy Offsite Ads) ----------
const g2Prices = [25, 60, 120, 250, 800] as const;
const g2Matrix = g2Prices.map((price) => {
  const org = calculateMarketplaceFee(MARKETPLACE_BY_ID.etsy, {
    salePrice: price,
    buyerShipping: 0,
    sellerShippingCost: 6,
    cogs: 0,
    salesTaxPct: 8,
  });
  const off12 = calculateMarketplaceFee(MARKETPLACE_BY_ID.etsy, {
    salePrice: price,
    buyerShipping: 0,
    sellerShippingCost: 6,
    cogs: 0,
    salesTaxPct: 8,
    adRatePct: 12,
  });
  const off15 = calculateMarketplaceFee(MARKETPLACE_BY_ID.etsy, {
    salePrice: price,
    buyerShipping: 0,
    sellerShippingCost: 6,
    cogs: 0,
    salesTaxPct: 8,
    etsyOffsiteAds: true,
  });
  return { price, org, off12, off15 };
});
const g2RevOrg = calculateMarketplaceFee(MARKETPLACE_BY_ID.etsy, {
  salePrice: 60,
  buyerShipping: 0,
  sellerShippingCost: 6,
  cogs: 18,
  salesTaxPct: 8,
}).targetPriceForNet(20);
const g2Rev12 = calculateMarketplaceFee(MARKETPLACE_BY_ID.etsy, {
  salePrice: 60,
  buyerShipping: 0,
  sellerShippingCost: 6,
  cogs: 18,
  salesTaxPct: 8,
  adRatePct: 12,
}).targetPriceForNet(20);
const g2Rev15 = calculateMarketplaceFee(MARKETPLACE_BY_ID.etsy, {
  salePrice: 60,
  buyerShipping: 0,
  sellerShippingCost: 6,
  cogs: 18,
  salesTaxPct: 8,
  etsyOffsiteAds: true,
}).targetPriceForNet(20);

// ---------- Precomputed SSOT Data for Guide 3 (Depop vs Poshmark by Weight) ----------
const g3WeightTiers = [
  { label: '8 oz Tee / Top', depopShip: 5.5, breakEven: '$36' },
  { label: '2 lb Denim Jeans', depopShip: 9.5, breakEven: '$61' },
  { label: '4 lb Winter Coat', depopShip: 14.0, breakEven: '$88' },
  { label: '5 lb Leather Boots', depopShip: 17.5, breakEven: '$110' },
] as const;

const g3TableRows: string[][] = [];
for (const tier of g3WeightTiers) {
  const rowCells: string[] = [`${tier.label} (${fmtUsd(tier.depopShip)} label)`];
  for (const price of [25, 45, 60, 90, 140]) {
    const d = calculateMarketplaceFee(MARKETPLACE_BY_ID.depop, {
      salePrice: price,
      buyerShipping: 0,
      sellerShippingCost: tier.depopShip,
      cogs: 0,
      salesTaxPct: 8,
    });
    const p = calculateMarketplaceFee(MARKETPLACE_BY_ID.poshmark, {
      salePrice: price,
      buyerShipping: 0,
      sellerShippingCost: 0,
      cogs: 0,
      salesTaxPct: 8,
    });
    const diff = round2(d.netPayout - p.netPayout);
    rowCells.push(diff >= 0 ? `Depop +${fmtUsd(diff)}` : `Poshmark +${fmtUsd(Math.abs(diff))}`);
  }
  rowCells.push(tier.breakEven);
  g3TableRows.push(rowCells);
}

const g3Equal60Depop = calculateMarketplaceFee(MARKETPLACE_BY_ID.depop, {
  salePrice: 60,
  buyerShipping: 0,
  sellerShippingCost: 6,
  cogs: 0,
  salesTaxPct: 8,
});
const g3Equal60Posh = calculateMarketplaceFee(MARKETPLACE_BY_ID.poshmark, {
  salePrice: 60,
  buyerShipping: 0,
  sellerShippingCost: 6,
  cogs: 0,
  salesTaxPct: 8,
});

// ---------- Precomputed SSOT Data for Guide 4 (Reverse Target-Net Pricing) ----------
const g4Matrix = MARKETPLACES.map((m) => {
  const solver = calculateMarketplaceFee(m, {
    salePrice: 60,
    buyerShipping: 0,
    sellerShippingCost: 6,
    cogs: 20,
    salesTaxPct: 8,
    monthlyOrders: 20,
  });
  const listPrice = solver.targetPriceForNet(25);
  const verified = calculateMarketplaceFee(m, {
    salePrice: listPrice,
    buyerShipping: 0,
    sellerShippingCost: 6,
    cogs: 20,
    salesTaxPct: 8,
    monthlyOrders: 20,
  });
  return { m, listPrice, verified };
}).sort((a, b) => a.listPrice - b.listPrice);

const g4Depop = g4Matrix.find((x) => x.m.id === 'depop')!;
const g4Ebay = g4Matrix.find((x) => x.m.id === 'ebay')!;
const g4Posh = g4Matrix.find((x) => x.m.id === 'poshmark')!;
const g4NaiveEbay = calculateMarketplaceFee(MARKETPLACE_BY_ID.ebay, {
  salePrice: 57.9,
  buyerShipping: 0,
  sellerShippingCost: 6,
  cogs: 20,
  salesTaxPct: 8,
});

// ---------- Precomputed SSOT Data for Guide 5 (Amazon 41-Order Rule) ----------
const g5Orders = [10, 25, 40, 41, 75, 150] as const;
const g5Matrix = g5Orders.map((orders) => {
  const ind = calculateMarketplaceFee(MARKETPLACE_BY_ID.amazon, {
    salePrice: 45,
    buyerShipping: 0,
    sellerShippingCost: 6,
    cogs: 15,
    salesTaxPct: 8,
    amazonProPlan: false,
    monthlyOrders: orders,
  });
  const pro = calculateMarketplaceFee(MARKETPLACE_BY_ID.amazon, {
    salePrice: 45,
    buyerShipping: 0,
    sellerShippingCost: 6,
    cogs: 15,
    salesTaxPct: 8,
    amazonProPlan: true,
    monthlyOrders: orders,
  });
  const monthlyIndFixed = round2(orders * 0.99);
  const monthlyDiff = round2(monthlyIndFixed - 39.99);
  return { orders, ind, pro, monthlyIndFixed, monthlyDiff };
});

// ---------- Precomputed SSOT Data for Guide 6 (Shopify vs eBay & Etsy) ----------
const g6Orders = [5, 10, 20, 50, 100] as const;
const g6Ebay60 = calculateMarketplaceFee(MARKETPLACE_BY_ID.ebay, {
  salePrice: 60,
  buyerShipping: 0,
  sellerShippingCost: 6,
  cogs: 0,
  salesTaxPct: 8,
});
const g6Etsy60 = calculateMarketplaceFee(MARKETPLACE_BY_ID.etsy, {
  salePrice: 60,
  buyerShipping: 0,
  sellerShippingCost: 6,
  cogs: 0,
  salesTaxPct: 8,
});
const g6Matrix = g6Orders.map((orders) => {
  const sh0 = calculateMarketplaceFee(MARKETPLACE_BY_ID.shopify, {
    salePrice: 60,
    buyerShipping: 0,
    sellerShippingCost: 6,
    cogs: 0,
    salesTaxPct: 8,
    monthlyOrders: orders,
    adRatePct: 0,
  });
  const sh15 = calculateMarketplaceFee(MARKETPLACE_BY_ID.shopify, {
    salePrice: 60,
    buyerShipping: 0,
    sellerShippingCost: 6,
    cogs: 0,
    salesTaxPct: 8,
    monthlyOrders: orders,
    adRatePct: 15,
  });
  return {
    orders,
    sh0,
    sh15,
    monthlyVsEbay: round2((g6Ebay60.totalFees - sh0.totalFees) * orders),
    monthlyVsEtsy: round2((g6Etsy60.totalFees - sh0.totalFees) * orders),
  };
});

export const GUIDES: GuideRecord[] = [
  {
    slug: 'ebay-sales-tax-fee-trap-2026',
    title: 'Why eBay’s 13.6% Fee Actually Costs 15%+ When Sales Tax Hits',
    shortTitle: 'eBay Sales Tax Fee Trap (2026)',
    metaTitle: 'Why eBay’s 13.6% Fee Hits 15%+ With Sales Tax (2026)',
    metaDescription: `eBay charges 13.6% on item + shipping + sales tax. On a $60 sale at 8% tax, real fees hit ${fmtUsd(g1Rows60[2].org.totalFees)} (${g1Rows60[2].org.effectiveFeePct.toFixed(2)}%) — and ${fmtUsd(g1Rows60[2].prom.totalFees)} with 5% Promoted Listings.`,
    category: 'eBay Margin Defense',
    readMinutes: 6,
    updatedLabel: 'Verified for 2026 Managed Payments',
    auditDate: DATA_AUDIT_DATE,
    keyTakeaway: `Never budget 13.6% for eBay. At 8%–10.25% buyer sales tax, your real organic fee lands between ${g1Rows60[2].org.effectiveFeePct.toFixed(2)}% and ${g1Rows60[3].org.effectiveFeePct.toFixed(2)}% on $60 items — and jumps past 21% the moment you add a 5% Promoted Listing.`,
    frontProof: `Audited against eBay US Managed Payments (2026): on a $60 free-shipping order shipped to an 8% sales tax state, eBay deducts ${fmtUsd(g1Rows60[2].org.totalFees)} (${g1Rows60[2].org.effectiveFeePct.toFixed(2)}% effective), including ${fmtUsd(g1Rows60[2].org.taxFeeDrag)} charged purely on state sales tax you never receive. Ship that exact same $60 item to Chicago or Los Angeles (10.25% tax) with a 5% Promoted Listing and fees surge to ${fmtUsd(g1Rows60[3].prom.totalFees)} (${g1Rows60[3].prom.effectiveFeePct.toFixed(2)}%).`,
    heroMetrics: [
      { label: '$60 Effective Rate (8% Tax)', value: `${g1Rows60[2].org.effectiveFeePct.toFixed(2)}%`, note: `${fmtUsd(g1Rows60[2].org.totalFees)} vs 13.6% headline` },
      { label: '$60 + 5% Ads (10.25% Tax)', value: `${g1Rows60[3].prom.effectiveFeePct.toFixed(2)}%`, note: `${fmtUsd(g1Rows60[3].prom.taxFeeDrag)} pure tax-on-fee drag` },
      { label: '$150 Tax Drag (10.25% Tax)', value: fmtUsd(g1Rows150[3].org.taxFeeDrag), note: 'Extra FVF paid on buyer tax alone' },
    ],
    sections: [
      {
        id: 'how-the-tax-multiplier-works',
        heading: 'How eBay’s Total-Amount-of-the-Sale Formula Compounds',
        paragraphs: [
          'Most resellers glance at eBay’s US fee schedule, see 13.6% + $0.40 for standard categories, and mentally multiply their sale price by 0.14. That mental shortcut understates real payouts on almost every domestic transaction because eBay calculates its Final Value Fee on the "total amount of the sale" — defined as item price + buyer-paid shipping + state sales tax collected by eBay.',
          'Under Marketplace Facilitator laws, eBay collects sales tax from the buyer and remits it directly to the state. You never hold that tax dollar, yet eBay charges 13.6% (and your full Promoted Listings ad rate) on top of it. Mathematically, your true variable rate becomes (13.6% + AdRate%) × (1 + SalesTax%). In a 10.25% tax jurisdiction with zero ads, 13.6% × 1.1025 immediately becomes 14.994% before the $0.40 per-order fixed charge even lands.',
          'The damage doubles when sellers run Promoted Listings at 5% to 8% to rescue low-impression listings. Because Promoted Listings also apply to the tax-inclusive total, a 5% ad rate in a 10.25% tax state costs 5.51% of item revenue — pushing combined fees to 20.51% plus $0.40, or 21.18% effective on a $60 sale.',
        ],
        table: {
          caption: 'Exact eBay US Standard Fee by Buyer Sales Tax Rate ($60 & $150 Orders, $0 Buyer Ship, $6 Seller Ship)',
          headers: ['Sale Price & Tax State', 'Organic Fee', 'Organic Eff. %', 'Tax-on-Fee Drag', '+5% Promoted Fee', '+5% Eff. %'],
          rows: [
            ...g1Rows60.map((x) => [
              `$60 @ ${x.tax}% tax`,
              fmtUsd(x.org.totalFees),
              `${x.org.effectiveFeePct.toFixed(2)}%`,
              fmtUsd(x.org.taxFeeDrag),
              fmtUsd(x.prom.totalFees),
              `${x.prom.effectiveFeePct.toFixed(2)}%`,
            ]),
            ...g1Rows150.map((x) => [
              `$150 @ ${x.tax}% tax`,
              fmtUsd(x.org.totalFees),
              `${x.org.effectiveFeePct.toFixed(2)}%`,
              fmtUsd(x.org.taxFeeDrag),
              fmtUsd(x.prom.totalFees),
              `${x.prom.effectiveFeePct.toFixed(2)}%`,
            ]),
          ],
          footnote: 'Computed directly from FeeShelf SSOT formula: buyerTotalWithTax × (0.136 + adRate) + $0.40.',
        },
      },
      {
        id: 'category-exceptions',
        heading: 'Category Brackets That Slash (or Worsen) the Tax Penalty',
        paragraphs: [
          'Not every eBay category sits at 13.6%. Because tax-on-fee drag scales proportionally with the underlying Final Value Fee percentage, choosing lower-commission niches or crossing eBay’s $150 sneaker threshold cuts both base fees and sales-tax drag simultaneously.',
          'Authenticated athletic shoes priced $150 or higher drop from 13.6% to 8.0% — trimming total fees on a $150 pair at 8% tax from $22.43 down to $13.36 and cutting sales-tax drag from $1.63 to $0.96. Guitars and basses sit even lower at 6.7%, making eBay one of the cheapest mainstream channels for musical instruments. Conversely, Books, Movies & Music jump to 15.3% + $0.40, meaning a 10% tax buyer pushes effective rates past 17% before shipping.',
        ],
        table: {
          caption: 'eBay Category Fee Spread on a $150 Sale (8% Sales Tax, $6 Seller Label)',
          headers: ['eBay Category Tier', 'Total Fees', 'Effective %', 'Tax-on-Fee Drag', 'Net Payout'],
          rows: g1CatRows,
        },
      },
      {
        id: 'store-and-pricing-fixes',
        heading: 'Three Concrete Fixes to Reclaim 2%–10% Per Order',
        paragraphs: [
          'First, bake an 8.5% average sales-tax buffer directly into your reverse pricing spreadsheet so you never get blindsided by California, New York, or Texas buyers. Treat eBay Standard as a 15.2% variable cost (not 13.6%) whenever calculating your minimum offer acceptance floor.',
          'Second, run the eBay Basic Store break-even test before upgrading. An annual Basic Store costs $21.95/month and trims standard Final Value Fees by roughly 0.9 percentage points in many categories (13.6% down to 12.7%). Divide $21.95 by 0.009 and your exact fee break-even is $2,439/month in gross sales. Below $2,400/month, only buy a Store if you exceed the 250 free monthly listings.',
          'Third, stop listing lightweight $25–$100 apparel on eBay with 5%–8% Promoted Listings. Shifting a $60 hoodie from eBay (15.35% organic / 20.75% promoted) to US Depop (4.32% effective, $2.59 total fee) saves $6.62 to $9.86 per unit with zero change in your sourcing cost.',
        ],
        callout: {
          tone: 'indigo',
          title: 'Quick Margin Rule for eBay Offers',
          body: `Multiply your eBay offer price by 0.845 and subtract your label cost to estimate real cash in hand before COGS. On a $60 offer with $6 postage, $60 × 0.845 − $6 = $44.70 (exact SSOT payout at 8% tax is ${fmtUsd(g1Rows60[2].org.netPayout)}).`,
        },
      },
    ],
    walkAwayTitle: 'When to Walk Away from eBay',
    walkAwayBullets: [
      'Walk away from eBay on sub-$25 fast-fashion clothing or media where $0.40 fixed + 15%+ tax-inclusive FVF + $5.50 postage leaves under $5 net profit.',
      'Walk away from running 8%+ Promoted Listings on commodity items with thin 25% gross margins — combined with 8%–10% buyer sales tax, eBay consumes 23%+ of gross revenue.',
      'Walk away from eBay Basic Store ($21.95/mo) if you sell fewer than 250 listings and under $2,439/month in gross sales — the fee discount will not cover the monthly subscription.',
    ],
    faqs: [
      {
        q: 'Why does eBay charge a fee on sales tax that I never keep?',
        a: 'eBay justifies including sales tax in the Final Value Fee base as part of its all-in Managed Payments processing structure, since card networks charge interchange on the full tax-inclusive charge. Regardless of rationale, it adds 1.09%–1.40% to your real selling cost in typical 8%–10.25% tax states.',
      },
      {
        q: 'Does offering free shipping reduce eBay’s sales-tax fee drag?',
        a: 'No. Because eBay charges 13.6% on item price plus buyer-paid shipping plus sales tax, rolling $6 shipping into a $66 free-shipping item produces the exact same fee base as listing $60 + $6 buyer shipping.',
      },
      {
        q: 'Which US marketplaces do NOT charge seller fees on sales tax?',
        a: 'Mercari (10% flat), Poshmark (20% flat), and Amazon (15% referral) all exclude state sales tax from their commission base ($0.00 tax-on-fee drag).',
      },
    ],
    relatedMarketplaces: ['ebay', 'mercari', 'depop'],
    relatedComparisons: ['ebay-vs-mercari', 'depop-vs-ebay', 'shopify-vs-ebay'],
  },
  {
    slug: 'etsy-offsite-ads-break-even-math',
    title: 'Etsy Offsite Ads Math: How to Price Around the Mandatory 12%–15% Cliff',
    shortTitle: 'Etsy Offsite Ads Break-Even Math',
    metaTitle: 'Etsy Offsite Ads Calculator & Pricing Math (2026 Guide)',
    metaDescription: `On a $60 Etsy order, organic fees are ${fmtUsd(g2Matrix[1].org.totalFees)} (10.48%) — Offsite Ads spike fees to ${fmtUsd(g2Matrix[1].off12.totalFees)} (12%) or ${fmtUsd(g2Matrix[1].off15.totalFees)} (15%). Exact catalog buffer math.`,
    category: 'Etsy Profitability',
    readMinutes: 7,
    updatedLabel: 'Audited Against 2026 Etsy Fee Policy',
    auditDate: DATA_AUDIT_DATE,
    keyTakeaway: `Never price an Etsy product for the 10.48% organic fee alone. Once you cross $10,000 in trailing 12-month sales, Etsy locks you into mandatory 12% Offsite Ads forever — pushing attributed orders past 22% total fees unless you bake a blended 2.5%–3.5% reserve across every listing.`,
    frontProof: `Audited on 2026 US Etsy Payments (8% buyer sales tax): a $60 organic order costs ${fmtUsd(g2Matrix[1].org.totalFees)} (${g2Matrix[1].org.effectiveFeePct.toFixed(2)}%). The exact same $60 order attributed to an Offsite Ad costs ${fmtUsd(g2Matrix[1].off12.totalFees)} (${g2Matrix[1].off12.effectiveFeePct.toFixed(2)}%) at the mandatory 12% tier or ${fmtUsd(g2Matrix[1].off15.totalFees)} (${g2Matrix[1].off15.effectiveFeePct.toFixed(2)}%) at the 15% tier — requiring you to raise your sticker price by ${fmtUsd(round2(g2Rev15 - g2RevOrg))} just to keep the same $20 net profit.`,
    heroMetrics: [
      { label: '$60 Organic Etsy Fee', value: fmtUsd(g2Matrix[1].org.totalFees), note: `${g2Matrix[1].org.effectiveFeePct.toFixed(2)}% effective (3 layers)` },
      { label: '$60 Mandatory 12% Ad', value: fmtUsd(g2Matrix[1].off12.totalFees), note: `${g2Matrix[1].off12.effectiveFeePct.toFixed(2)}% effective (≥$10k/yr)` },
      { label: '$60 Opt-In 15% Ad', value: fmtUsd(g2Matrix[1].off15.totalFees), note: `${g2Matrix[1].off15.effectiveFeePct.toFixed(2)}% effective (<$10k/yr)` },
    ],
    sections: [
      {
        id: 'three-layer-stack-plus-offsite',
        heading: 'The 4-Layer Fee Stack Behind Etsy’s 25% Margin Shock',
        paragraphs: [
          'Etsy advertises a 6.5% transaction fee, which leads new makers to assume their total cut sits under 10%. In reality, every US order triggers three mandatory layers before marketing even enters the picture: $0.20 listing renewal, 6.5% transaction fee on item + shipping, and 3.0% + $0.25 Etsy Payments processing on the tax-inclusive total (item + shipping + buyer sales tax). On a $25 item at 8% tax, those three layers already consume $2.89, or 11.56%.',
          'Layer four is Offsite Ads. Etsy buys Google Shopping, Meta, Pinterest, and Bing placements pointing to your listings. If a shopper clicks one of those ads and buys anything from your shop within 30 days, Etsy deducts an extra 15% of item + shipping (if your trailing 12-month revenue is under $10,000 and you have not opted out) or a mandatory 12% (once your shop crosses $10,000/yr — with no opt-out ever again).',
          'The lone safety valve is Etsy’s $100 per-order cap on Offsite Ads. At 15%, the cap activates above $666.67 in order value; at 12%, it activates above $833.33. That makes high-ticket furniture and fine jewelry dramatically more resilient to Offsite Ads than $25–$120 gifts.',
        ],
        table: {
          caption: 'Exact Etsy US Fees: Organic vs 12% Mandatory vs 15% Offsite Ads (8% Sales Tax, $0 Buyer Ship)',
          headers: ['Order Price', 'Organic Fee (%)', '12% Mandatory Offsite (%)', '15% Offsite Ads (%)', 'Extra Hit (15% vs Org)'],
          rows: g2Matrix.map((x) => [
            fmtUsd(x.price),
            `${fmtUsd(x.org.totalFees)} (${x.org.effectiveFeePct.toFixed(2)}%)`,
            `${fmtUsd(x.off12.totalFees)} (${x.off12.effectiveFeePct.toFixed(2)}%)`,
            `${fmtUsd(x.off15.totalFees)} (${x.off15.effectiveFeePct.toFixed(2)}%)`,
            `+${fmtUsd(round2(x.off15.totalFees - x.org.totalFees))}`,
          ]),
          footnote: 'Note: On an $800 order, 15% Offsite Ads hits the $100 cap (vs $120 uncapped), compressing effective rate to 22.30%.',
        },
      },
      {
        id: 'blended-catalog-buffer',
        heading: 'The Blended Attribution Formula (Stop Pricing Only for Worst-Case)',
        paragraphs: [
          'Suppose your handmade ceramic mug costs $18 in clay, glaze, packaging, and labor, plus $6 in USPS Ground Advantage postage, and you require $20.00 net profit per mug. Running our SSOT reverse-pricing solver at 8% buyer tax reveals three very different required list prices: $49.25 for an organic Etsy sale, $56.83 if hit by a 12% Offsite Ad, and $59.06 if hit by a 15% Offsite Ad.',
          'Raising every mug overnight from $49.25 to $59.06 (+19.9%) will tank organic conversion against competitors. Instead, calculate your shop’s real Offsite Ads attribution share from Etsy Shop Manager -> Marketing -> Offsite Ads. Most established Etsy shops see 15% to 25% of total revenue attributed to Offsite Ads.',
          'Multiply your attribution share by your Offsite Ads rate to find your blended catalog surcharge: at 20% attribution × 12% mandatory fee, your blended surcharge is 2.40% across all orders. Adding a 3.0% price cushion across your entire catalog (listing the mug at ~$50.75–$51.00) fully funds every Offsite Ad invoice while keeping your sticker price competitive.',
        ],
        callout: {
          tone: 'emerald',
          title: 'Exact Reverse-Pricing Spread ($18 COGS + $6 Ship + $20 Target Profit)',
          body: `Organic Etsy list price: ${fmtUsd(g2RevOrg)} · 12% Mandatory Offsite Ad price: ${fmtUsd(g2Rev12)} · 15% Offsite Ad price: ${fmtUsd(g2Rev15)}. If 20% of orders convert via 12% Offsite Ads, raising your base price by just +3.0% covers the entire annual Offsite Ad bill.`,
        },
      },
      {
        id: 'ten-thousand-cliff-strategy',
        heading: 'How to Handle the $10,000 Mandatory Lock-In Cliff',
        paragraphs: [
          'Shops earning under $10,000 in the trailing 365 days should audit their gross margin immediately: if your gross margin after materials and shipping is under 45%, turn Offsite Ads OFF in Shop Manager right now. Paying 15% on top of 10.5% standard fees leaves under 20% for your labor.',
          'Once your shop approaches $8,500–$9,500 in trailing revenue, prepare two defenses before crossing $10,000: (1) retire low-margin sub-$20 add-on items that lose money under 22%+ fees or bundle them into $45+ gift sets, and (2) launch a companion Shopify Basic store ($39/mo) with a printed brand insert card so repeat buyers reorder at 2.9% + $0.30 instead of triggering another 12% Etsy Offsite Ad within the 30-day attribution cookie.',
        ],
      },
    ],
    walkAwayTitle: 'When to Walk Away from Etsy Offsite Ads (or Etsy)',
    walkAwayBullets: [
      'Walk away (opt out immediately) if your shop is under $10,000/yr and your product gross margin after COGS + postage is below 45% — a single 15% Offsite Ad turns a sale negative.',
      'Walk away from selling $8–$14 physical items individually on Etsy — $0.45 in fixed fees plus 9.5%–24.5% variable fees strips out almost every dollar of profit; bundle into 3-packs above $30.',
      'Walk away from keeping repeat-purchase customers on Etsy past 20 orders/month — move reorders to Shopify Basic (2.9% + $0.30) to stop paying 10.5%–22.5% on buyers who already trust your brand.',
    ],
    faqs: [
      {
        q: 'Can I opt out of Etsy Offsite Ads after crossing $10,000 in a year?',
        a: 'No. Crossing $10,000 USD in any rolling 365-day period permanently enrolls your shop in mandatory Offsite Ads at the 12% rate (capped at $100/order), even if your sales drop below $10,000 in a future year.',
      },
      {
        q: 'Does Etsy charge the 12%–15% Offsite Ad fee on sales tax?',
        a: 'No. Etsy calculates Offsite Ads on the item price plus shipping charged to the buyer, excluding state sales tax (unlike the 3.0% Etsy Payments fee, which does include sales tax).',
      },
      {
        q: 'Why does a $60 Etsy Offsite Ad order cost $15.29 instead of $15.00?',
        a: `Because the 15% Offsite Ad ($9.00) stacks on top of $0.20 listing + $3.90 transaction (6.5%) + $2.19 Etsy Payments (3% on $64.80 tax-inclusive total + $0.25) = ${fmtUsd(g2Matrix[1].off15.totalFees)} total.`,
      },
    ],
    relatedMarketplaces: ['etsy', 'shopify', 'ebay'],
    relatedComparisons: ['etsy-vs-shopify', 'ebay-vs-etsy', 'etsy-vs-amazon'],
  },
  {
    slug: 'depop-0-percent-fee-vs-poshmark-20-percent',
    title: 'Depop 0% Seller Fee vs Poshmark 20%: Exact Payout Break-Even by Weight',
    shortTitle: 'Depop 0% vs Poshmark 20% Weight Break-Even',
    metaTitle: 'Depop 0% vs Poshmark 20%: Weight Break-Even (2026)',
    metaDescription: `Depop beats Poshmark by ${fmtUsd(round2(g3Equal60Depop.netPayout - g3Equal60Posh.netPayout))} on equal shipping at $60 — but Poshmark's buyer-paid 5-lb label wins on heavy coats under $88. Exact weight matrix.`,
    category: 'Apparel Resale Strategy',
    readMinutes: 6,
    updatedLabel: 'Audited for 2026 US Apparel Fees',
    auditDate: DATA_AUDIT_DATE,
    keyTakeaway: `Stop guessing between Depop and Poshmark. When buyers pay shipping on both apps, Depop wins at EVERY price (+$9.41 at $60). When you offer free shipping on Depop vs Poshmark’s buyer-paid $7.97 Priority label, weight sets an exact dollar cutoff: $36 for an 8 oz tee, $61 for 2 lb jeans, $88 for a 4 lb coat, and $110 for 5 lb boots.`,
    frontProof: `Audited on 2026 US seller fee schedules (8% sales tax): on a $60 apparel sale with equal $6 shipping, Depop takes just ${fmtUsd(g3Equal60Depop.totalFees)} (${g3Equal60Depop.effectiveFeePct.toFixed(2)}%) vs Poshmark’s ${fmtUsd(g3Equal60Posh.totalFees)} (20.0%) — a ${fmtUsd(round2(g3Equal60Depop.netPayout - g3Equal60Posh.netPayout))} Depop win. Flip shipping so the Poshmark buyer pays their $7.97 up-to-5-lb Priority label ($0 seller postage) while you pay $14.00 free shipping on a 4 lb coat on Depop, and Poshmark beats Depop by $4.59 at $60 — until the price passes $88, where Depop reclaims the lead.`,
    heroMetrics: [
      { label: '$60 Equal-Ship Depop Lead', value: `+${fmtUsd(round2(g3Equal60Depop.netPayout - g3Equal60Posh.netPayout))}`, note: `${fmtUsd(g3Equal60Depop.totalFees)} vs ${fmtUsd(g3Equal60Posh.totalFees)} fee` },
      { label: '2 lb Jeans Cutoff (Free Ship)', value: '$61', note: 'Depop wins $61+; Poshmark wins <$61' },
      { label: '4 lb Coat Cutoff (Free Ship)', value: '$88', note: 'Poshmark 5-lb label wins <$88' },
    ],
    sections: [
      {
        id: 'why-weight-flips-the-winner',
        heading: 'Why Package Weight Is the Only Variable That Lets Poshmark Beat Depop',
        paragraphs: [
          'On pure commission math, Poshmark never catches US Depop. Depop dropped its 10% selling commission to 0% in the US and charges only 3.3% + $0.45 Depop Payments processing (applied to the tax-inclusive total). Poshmark charges a flat $2.95 under $15 and a flat 20.0% at $15 and above. That gives Depop a ~16.4-percentage-point fee advantage at every price point.',
          'The sole equalizer is postage on heavy parcels. Poshmark negotiates a single buyer-paid $7.97 USPS Priority Mail label covering any box up to 5 pounds — costing the seller $0.00 out of pocket (provided you do not attach a shipping discount via Offer to Likers). If you list that same 4-pound wool coat or 5-pound pair of Doc Martens on Depop with free shipping to stay competitive, commercial USPS Ground Advantage or UPS postage across zones 6–8 costs $14.00 to $17.50 straight out of your payout.',
          'Solving the exact break-even equation — 0.20 × P = (0.033 × 1.08 × P) + $0.45 + SellerDepopPostage — produces a crisp decision threshold for every parcel weight: Break-Even Price = (SellerDepopPostage + $0.45) / 0.16436. Memorize the four cutoffs below and you will never cross-list an item to the lower-paying app again.',
        ],
        table: {
          caption: 'Exact Net Payout Winner: Depop Free Shipping (Seller Pays Postage) vs Poshmark Buyer-Paid $7.97 Label (8% Tax)',
          headers: ['Parcel Weight & Depop Label', '$25 Sale', '$45 Sale', '$60 Sale', '$90 Sale', '$140 Sale', 'Depop Cutoff'],
          rows: g3TableRows,
          footnote: 'Computed via FeeShelf SSOT: Depop seller pays full listed postage; Poshmark seller pays $0 shipping (buyer pays $7.97 label up to 5 lbs).',
        },
      },
      {
        id: 'buyer-paid-shipping-on-both',
        heading: 'What If Buyers Pay Shipping on Both Platforms?',
        paragraphs: [
          'When you switch Depop listings to buyer-paid shipping (either Depop Shipping labels or custom Pirate Ship commercial rates billed to the buyer), your seller postage drops to $0 on both platforms. Under buyer-paid shipping, Poshmark’s 5-lb label advantage vanishes completely from your seller ledger — though Poshmark’s $7.97 label may still look cheaper to the buyer on a 4–5 lb box than a $13.99 Depop XL label.',
          'For every item under 1 pound (tees, shirts, leggings, hats, lightweight dresses), USPS Ground Advantage costs $4.50–$6.00 — meaning Depop is cheaper for BOTH the buyer (lower shipping than Poshmark’s $7.97) AND the seller (saving $4.48 at $30, $9.41 at $60, and $24.20 at $150). There is zero mathematical reason to prioritize Poshmark for lightweight apparel priced above $25.',
        ],
      },
      {
        id: 'two-hidden-traps',
        heading: 'Two Hidden Margin Killers: Depop Boosted (+8%) & Poshmark OTL',
        paragraphs: [
          'Two optional features silently distort this matrix if you click them carelessly. First, Depop Boosted Listings adds an 8.0% fee on item + shipping whenever a buyer clicks a Boosted tile within 28 days. On a $60 hoodie, Boosted raises Depop’s fee from $2.59 to $7.39 (12.32% effective) — still $4.61 cheaper than Poshmark’s $12.00, but no longer cheaper than Mercari’s flat $6.00.',
          'Second, Poshmark’s Offer to Likers (OTL) forces you to include a seller-paid shipping discount ($2.02 minimum up to $7.97 free shipping) on top of the 20% cut. Sending a 10% off + $4.99 discounted shipping OTL on a $60 listing cuts your payout from $48.00 down to $40.22 — losing $11.19 to a standard $60 Depop sale.',
        ],
        callout: {
          tone: 'coral',
          title: 'Never Send Blanket Offer-to-Likers on Sub-$30 Poshmark Items',
          body: 'On a $20 Poshmark item, 20% fee ($4.00) plus a $3.00 OTL shipping discount ($7.00 total) strips 35% of gross revenue before COGS. Use Poshmark’s bundle feature to send private offers without mandatory shipping discounts.',
        },
      },
    ],
    walkAwayTitle: 'When to Walk Away from Poshmark or Depop',
    walkAwayBullets: [
      'Walk away from Poshmark on every lightweight (<1 lb) streetwear, Y2K, or athletic piece priced $35+ — you forfeit $5 to $25+ per sale compared to Depop’s 0% seller commission.',
      'Walk away from Depop free shipping on heavy 3–5 lb winter coats, boots, and denim bundles priced under $75 — paying $14–$17.50 out of pocket loses $4.59 to $13.84 per order to Poshmark’s buyer-paid 5-lb label.',
      'Walk away from listing sub-$15 clothing on Poshmark — the $2.95 minimum fee hits 29.5% at $10, whereas Depop takes under $0.85.',
    ],
    faqs: [
      {
        q: 'Why does Depop still beat Poshmark on an 8 oz tee even when I pay $5.50 free shipping?',
        a: 'Because Poshmark’s 20% fee grows fast. On a $60 tee, Poshmark takes $12.00 while Depop takes $2.59 fee + $5.50 postage = $8.09 total — leaving you $3.91 ahead on Depop.',
      },
      {
        q: 'What is the exact price where Depop beats Poshmark on a 4 lb winter coat?',
        a: 'If shipping the 4 lb coat free on Depop costs $14.00 while the Poshmark buyer pays $7.97 ($0 seller cost), break-even sits at $88. Poshmark wins below $88 (saving $4.59 at $60); Depop wins above $88 (saving $8.56 at $140).',
      },
      {
        q: 'Does Depop charge buyers a fee that hurts conversion?',
        a: 'Yes, US Depop shifted marketplace fees onto buyers (a buyer marketplace fee at checkout), so pricing your Depop listing 5% below your Poshmark price keeps the buyer’s landed checkout total competitive while STILL netting you 10%+ more cash.',
      },
    ],
    relatedMarketplaces: ['depop', 'poshmark', 'mercari'],
    relatedComparisons: ['depop-vs-poshmark', 'ebay-vs-poshmark', 'poshmark-vs-mercari'],
  },
  {
    slug: 'reverse-pricing-for-target-net-profit',
    title: 'Reverse Marketplace Pricing: Exact Formula to Pocket Your Target Dollar Profit',
    shortTitle: 'Reverse Target-Net Pricing Formula',
    metaTitle: 'Reverse Marketplace Pricing: Hit Exact Net Profit (2026)',
    metaDescription: `Want exactly $25 net profit on a $20 COGS / $6 shipping flip? List at ${fmtUsd(g4Depop.listPrice)} on Depop, ${fmtUsd(g4Ebay.listPrice)} on eBay, or ${fmtUsd(g4Posh.listPrice)} on Poshmark. Exact algebra + 7-platform table.`,
    category: 'Pricing & Unit Economics',
    readMinutes: 6,
    updatedLabel: 'Verified Across All 7 Marketplaces (2026)',
    auditDate: DATA_AUDIT_DATE,
    keyTakeaway: `Never multiply your cost by 1.15 to "cover a 15% fee" — that guarantees a profit shortfall on every order. Divide (COGS + Shipping + Target Profit + Fixed Fees) by (1 − Tax-Adjusted Variable Fee Rate) to hit your exact dollar profit to the penny across all 7 platforms.`,
    frontProof: `Worked 7-platform proof ($20 COGS + $6 seller postage + $25.00 exact target net profit, 8% buyer sales tax): you must list at ${fmtUsd(g4Depop.listPrice)} on Depop, ${fmtUsd(g4Ebay.listPrice)} on eBay Standard, and ${fmtUsd(g4Posh.listPrice)} on Poshmark — a ${fmtUsd(round2(g4Posh.listPrice - g4Depop.listPrice))} sticker-price spread for the exact same $25.00 take-home check. Using naive "+13.6%" markup on eBay ($57.90) leaves you only ${fmtUsd(g4NaiveEbay.netProfit)} — missing your target by ${fmtUsd(round2(25 - g4NaiveEbay.netProfit))} on every single flip.`,
    heroMetrics: [
      { label: 'Depop List Price ($25 Net)', value: fmtUsd(g4Depop.listPrice), note: `${fmtUsd(g4Depop.verified.totalFees)} total fee` },
      { label: 'eBay List Price ($25 Net)', value: fmtUsd(g4Ebay.listPrice), note: `${fmtUsd(g4Ebay.verified.totalFees)} total fee (incl. tax drag)` },
      { label: 'Poshmark List Price ($25 Net)', value: fmtUsd(g4Posh.listPrice), note: `${fmtUsd(round2(g4Posh.listPrice - g4Depop.listPrice))} higher than Depop` },
    ],
    sections: [
      {
        id: 'why-naive-markup-fails',
        heading: 'Why Naive "+15% Markup" Fails Every Single Time',
        paragraphs: [
          'Suppose you buy a jacket for $20.00, expect to spend $6.00 on USPS Ground Advantage shipping, and want to walk away with exactly $25.00 net profit. Your non-fee cash stack is $20 + $6 + $25 = $51.00. Most sellers lazily add eBay’s 13.6% headline fee to $51 ($51 × 1.136 = $57.94) and list at $57.90.',
          `That math leaks money from two directions at once. First, eBay charges 13.6% on the HIGHER final selling price ($57.90), not on your $51 cost basis. Second, eBay applies that 13.6% to the buyer's 8% sales tax ($4.63) and adds $0.40 per order. Total eBay fees on $57.90 hit ${fmtUsd(g4NaiveEbay.totalFees)}, leaving you just ${fmtUsd(g4NaiveEbay.netProfit)} net profit — ${fmtUsd(round2(25 - g4NaiveEbay.netProfit))} short of your $25 goal on every single unit.`,
          'Over 200 flips a year, that tiny pricing error silently evaporates $400+ in profit you thought you earned.',
        ],
      },
      {
        id: 'exact-algebraic-formula',
        heading: 'The Exact Closed-Form Reverse Pricing Formula',
        paragraphs: [
          'To solve for the exact list price P that delivers target profit T with free shipping (buyerShipping = 0), separate fixed dollar costs from percentage rates that scale with P:',
          'P = (COGS + SellerShipping + TargetProfit + FixedOrderFees) / (1 − EffectiveVariableRate)',
          'Where EffectiveVariableRate accounts for tax-inclusive fee bases: on eBay Standard, EffectiveVariableRate = (0.136 + AdRate) × (1 + SalesTaxRate). At 8% sales tax and 0% ads, 0.136 × 1.08 = 0.14688, so your denominator is (1 − 0.14688) = 0.85312. Plugging in ($20 + $6 + $25 + $0.40) / 0.85312 yields $51.40 / 0.85312 = $60.25 — which nets exactly $25.00 to the cent.',
        ],
        table: {
          caption: 'Exact List Price Required to Pocket $25.00 Net Profit ($20 COGS + $6 Seller Ship, 8% Tax, 20 Orders/Mo)',
          headers: ['Platform', 'Required List Price', 'Total Platform Fees', 'Effective Fee %', 'Verified Net Profit', 'Price Premium vs Depop'],
          rows: g4Matrix.map((x) => [
            x.m.shortName,
            fmtUsd(x.listPrice),
            fmtUsd(x.verified.totalFees),
            `${x.verified.effectiveFeePct.toFixed(2)}%`,
            fmtUsd(x.verified.netProfit),
            x.m.id === 'depop' ? 'Baseline ($0.00)' : `+${fmtUsd(round2(x.listPrice - g4Depop.listPrice))}`,
          ]),
          footnote: 'Solved via FeeShelf SSOT binary solver targetPriceForNet(25) and cross-verified against calculateMarketplaceFee.',
        },
      },
      {
        id: 'cross-listing-price-ladder',
        heading: 'How to Build a Cross-Listing Price Ladder That Protects Margin',
        paragraphs: [
          'High-volume resellers who cross-list the same SKU across Depop, Mercari, eBay, and Poshmark should NEVER use one flat sticker price across all four apps. Flat pricing either overprices your Depop listing (slowing sell-through) or underprices your Poshmark listing (losing $10+ per sale).',
          'Instead, lock your target net dollar profit first and set platform-specific sticker prices directly from the table above: $54 on Depop, $57 on Mercari, $60 on eBay, and $64 on Poshmark. Wherever the item sells first, your bank account receives the exact same $25.00 profit — and buyers on low-fee platforms get rewarded with sharper prices that convert faster.',
        ],
        callout: {
          tone: 'indigo',
          title: 'Fast Cross-Listing Multipliers (From Your Depop Price)',
          body: 'Starting from your target Depop price: add +6% for Mercari, +7% for Etsy organic, +13% for eBay Standard, +15% for Amazon Individual, and +20% for Poshmark to keep net dollar profit equal across channels.',
        },
      },
    ],
    walkAwayTitle: 'When to Walk Away from a Sourcing Flip',
    walkAwayBullets: [
      'Walk away at the thrift store or liquidation auction if the required reverse list price exceeds recent sold comps on your target platform by more than 10% — you cannot out-optimize bad COGS.',
      'Walk away from cross-listing identically priced items on Poshmark and Depop — if your item only comps at $55 max, skip Poshmark ($17.25 net after $20 COGS + $6 ship) and focus on Depop ($26.58 net).',
      'Walk away from ignoring fixed fees ($0.40 eBay, $0.45 Etsy, $0.99 Amazon Individual, $2.95 Poshmark <$15) on sub-$20 flips — fixed fees distort percentage formulas dramatically at low price points.',
    ],
    faqs: [
      {
        q: 'Why is Etsy’s verified net profit $24.99 on $57.00 instead of $25.00?',
        a: 'Because individual fee line items ($0.20 listing, 6.5% transaction, 3% + $0.25 Etsy Payments) round independently to the nearest cent. Raising the list price by $0.02 to $57.02 guarantees $25.00+ net after cent-level rounding.',
      },
      {
        q: 'How do I adjust the formula when the buyer pays shipping?',
        a: 'If the buyer pays $6 shipping and your label costs $6, your net shipping cash flow is $0 — but platforms that include buyer shipping in fees (eBay, Etsy, Mercari, Depop, Amazon, Shopify) still charge their percentage on that $6, adding $0.20–$0.90 to FixedOrderFees in the numerator.',
      },
      {
        q: 'Can FeeShelf calculate reverse target-net prices automatically?',
        a: 'Yes. Every FeeShelf calculator and the free Chrome Extension runs the exact 36-step solver in real time as you enter your COGS, shipping cost, sales tax rate, and target profit.',
      },
    ],
    relatedMarketplaces: ['depop', 'ebay', 'poshmark', 'mercari'],
    relatedComparisons: ['depop-vs-poshmark', 'ebay-vs-mercari', 'depop-vs-ebay'],
  },
  {
    slug: 'amazon-individual-vs-professional-41-order-rule',
    title: 'Amazon Individual ($0.99) vs Professional ($39.99/mo): The 41-Order Break-Even Audit',
    shortTitle: 'Amazon 41-Order Pro Break-Even Audit',
    metaTitle: 'Amazon Individual vs Pro Plan: 41-Order Audit (2026)',
    metaDescription: 'Exact break-even between Amazon Individual ($0.99/unit) and Professional ($39.99/mo) is 41 orders/month. See monthly savings from 10 to 150 orders + Buy Box math.',
    category: 'Amazon Selling Plans',
    readMinutes: 6,
    updatedLabel: 'Verified Against 2026 Amazon US Pricing',
    auditDate: DATA_AUDIT_DATE,
    keyTakeaway: `Never upgrade to Amazon’s $39.99/mo Professional Plan on hope alone — and never stay on Individual past 40 orders/month. Pure fee math flips at exactly 41 units/month ($40.59 Individual vs $39.99 Pro), saving $414/year at 75 orders/month and $1,302/year at 150 orders/month.`,
    frontProof: `Audited on 2026 Amazon US selling plans ($45 AOV, 15% referral fee = $6.75/unit, $6 shipping, $15 COGS): at 40 monthly orders, Individual costs $39.60 in plan fees vs $39.99 on Pro (Individual wins by $0.39). At 41 monthly orders, Individual hits $40.59 while Pro stays locked at $39.99 — flipping Pro into a permanent winner that cuts per-order fees from ${fmtUsd(g5Matrix[0].ind.totalFees)} down to ${fmtUsd(g5Matrix[5].pro.totalFees)} at 150 orders/month.`,
    heroMetrics: [
      { label: 'Exact Plan Break-Even', value: '41 Orders/Mo', note: '$39.99 ÷ $0.99 = 40.39 units' },
      { label: '75 Orders/Mo Pro Savings', value: '$34.26/mo', note: '$411/yr saved vs Individual' },
      { label: '150 Orders/Mo Pro Savings', value: '$108.51/mo', note: '$1,302/yr saved vs Individual' },
    ],
    sections: [
      {
        id: 'exact-41-order-math',
        heading: 'The Exact 41-Order Break-Even Matrix',
        paragraphs: [
          'Amazon’s 15% standard referral fee ($0.30 minimum, 8% on PCs/electronics, 17% on apparel over $20) is identical on both the Individual and Professional plans, and both exclude state sales tax from the referral base. The ONLY direct plan fee difference is how you pay Amazon’s selling-account toll: $0.99 per item sold on Individual versus a flat $39.99/month subscription on Professional.',
          'Divide $39.99 by $0.99 and the algebraic crossing point is 40.3939 units per month. Because you cannot sell 0.39 of a unit, 40 orders is the last volume where Individual saves money ($39.60 vs $39.99), and 41 orders is the exact threshold where Professional becomes cheaper ($39.99 vs $40.59). Every unit above 40 drops your effective per-order fee closer to the raw 15% referral floor.',
        ],
        table: {
          caption: 'Amazon Individual vs Professional Plan Cost Audit ($45 AOV, 15% Referral, $6 Seller Ship, $15 COGS)',
          headers: ['Monthly Orders', 'Individual Fee/Order', 'Pro Fee/Order', 'Monthly Plan Fee (Ind vs Pro)', 'Monthly Winner & Delta'],
          rows: g5Matrix.map((x) => [
            `${x.orders} orders/mo`,
            fmtUsd(x.ind.totalFees),
            fmtUsd(x.pro.totalFees),
            `${fmtUsd(x.monthlyIndFixed)} vs $39.99`,
            x.monthlyDiff >= 0 ? `Pro saves ${fmtUsd(x.monthlyDiff)}/mo` : `Individual saves ${fmtUsd(Math.abs(x.monthlyDiff))}/mo`,
          ]),
          footnote: 'Per-order fees computed via FeeShelf SSOT: $45 × 15% ($6.75) + either $0.99 (Individual) or $39.99 / monthlyOrders (Pro).',
        },
      },
      {
        id: 'when-pro-pays-before-41',
        heading: 'Three Situations Where Professional Beats Individual Below 41 Orders',
        paragraphs: [
          'Pure fee arithmetic says wait until 41 orders, but three operational gates on Amazon can justify paying $39.99/month as early as 20–25 orders/month if your unit profit exceeds $12:',
        ],
        bullets: [
          'Featured Offer (Buy Box) Eligibility: Individual accounts cannot win the Buy Box on merchant-fulfilled (FBM) listings, hiding your offer behind the "See All Buying Options" click where conversion drops 60%–80%. Winning just 2–3 extra high-margin sales per month via the Buy Box pays for the entire $39.99 plan.',
          'Sponsored Products PPC & Coupons: Only Professional accounts can launch Sponsored Products ads or clip-on coupons. Private-label launches cannot rank page-1 keywords without PPC.',
          'Category Ungating, Bulk Feeds & Tax Automation: Restricted beauty, grocery, and automotive categories plus third-party inventory sync tools (InventoryLab, repricers, Shopify connectors) require a Professional account.',
        ],
      },
      {
        id: 'hidden-amazon-costs',
        heading: 'Do Not Forget FBA Pick-and-Pack and Bi-Weekly Payout Holds',
        paragraphs: [
          'Whether you pick Individual or Professional, Amazon’s 15% referral fee is only half the ledger if you use Fulfillment by Amazon (FBA). Standard-size FBA fulfillment fees add $3.22 to $6.50+ per unit, plus monthly storage fees, peak Q4 surcharges, and return processing fees on apparel.',
          'For casual resellers moving 10–25 used books, toys, or electronics per month, Amazon Individual’s $0.99/item surcharge pushes effective fees on a $30 item to 18.30% ($5.49) — $0.68 more than eBay Standard ($4.81) and $2.49 more than Mercari ($3.00), with a 14-day rolling payout hold versus 1–2 days on eBay.',
        ],
        callout: {
          tone: 'emerald',
          title: 'Downgrade Rule for Seasonal Q4 Sellers',
          body: 'You can downgrade from Professional ($39.99/mo) back to Individual ($0/mo) in Seller Central Settings -> Account Info -> Your Services in January if your post-holiday volume drops below 30 orders/month, then switch back before October.',
        },
      },
    ],
    walkAwayTitle: 'When to Walk Away from Amazon Individual or Pro',
    walkAwayBullets: [
      'Walk away from Amazon Professional ($39.99/mo) if you sell fewer than 20 casual used items/month and do not need Buy Box or PPC — you are donating $20–$30/month in wasted subscription fees.',
      'Walk away from Amazon Individual ($0.99/unit) the moment your trailing 30-day volume hits 41 orders — staying on Individual past 75 orders/month wastes $411+/year for fewer features.',
      'Walk away from Amazon altogether for sub-$15 lightweight items — between 15% referral, $0.99 Individual fee (or FBA pick-and-pack), and high return rates, eBay or Mercari preserves dramatically more cash.',
    ],
    faqs: [
      {
        q: 'What is the exact break-even order count for Amazon Professional Plan?',
        a: '41 orders per month. At 40 orders, Individual costs $39.60 ($0.39 cheaper than Pro). At 41 orders, Individual costs $40.59 while Pro remains $39.99 ($0.60 cheaper on Pro).',
      },
      {
        q: 'Does Amazon Professional lower the 15% referral fee?',
        a: 'No. Both Individual and Professional sellers pay the exact same category referral percentages (15% standard, 8% consumer electronics/PCs, 17% apparel over $20). Professional only replaces the $0.99 per-item fee with $39.99/month.',
      },
      {
        q: 'Can I switch back from Amazon Professional to Individual without losing my listings?',
        a: 'Yes. Your existing ASIN listings stay intact when downgrading to Individual, though Sponsored Products campaigns pause and custom shipping templates revert to Amazon default rates.',
      },
    ],
    relatedMarketplaces: ['amazon', 'ebay', 'shopify'],
    relatedComparisons: ['ebay-vs-amazon', 'amazon-vs-shopify', 'etsy-vs-amazon'],
  },
  {
    slug: 'shopify-vs-marketplace-fees-break-even',
    title: 'Shopify Basic ($39/mo) vs eBay & Etsy: When Owning Your Store Actually Saves Money',
    shortTitle: 'Shopify vs eBay & Etsy Break-Even',
    metaTitle: 'Shopify Basic vs eBay & Etsy: Fee Break-Even (2026)',
    metaDescription: `On organic $60 orders, Shopify Basic breaks even in 6 orders vs eBay and 10 orders vs Etsy — saving $312.50/mo at 50 orders. Add 15% paid ads and Shopify loses at every volume.`,
    category: 'Owned Store Economics',
    readMinutes: 7,
    updatedLabel: 'Audited on 2026 Shopify Basic Pricing',
    auditDate: DATA_AUDIT_DATE,
    keyTakeaway: `Shopify’s 2.9% + $0.30 processing rate crushes eBay and Etsy ONLY when you own your traffic. At $60 AOV with organic traffic, Shopify breaks even at 6 monthly orders vs eBay and 10 monthly orders vs Etsy. Spend 15% on Meta/Google ads to feed Shopify, and your total cost ($11.96–$18.98/order) becomes MORE expensive than BOTH marketplaces at every order volume.`,
    frontProof: `Audited on 2026 US schedules ($60 AOV, 8% sales tax, $6 seller shipping): Shopify Basic’s variable card fee is just $2.18/order versus ${fmtUsd(g6Ebay60.totalFees)} on eBay and ${fmtUsd(g6Etsy60.totalFees)} on Etsy organic. Including the $39/mo subscription at 50 monthly organic orders, Shopify costs ${fmtUsd(g6Matrix[3].sh0.totalFees)}/order — saving ${fmtUsd(g6Matrix[3].monthlyVsEbay)}/month vs eBay and ${fmtUsd(g6Matrix[3].monthlyVsEtsy)}/month vs Etsy. Layer on a realistic 15% paid ad CAC ($9.00/order), however, and Shopify jumps to ${fmtUsd(g6Matrix[3].sh15.totalFees)}/order — losing $2.75/order to eBay and $5.67/order to Etsy.`,
    heroMetrics: [
      { label: 'Organic Break-Even vs eBay', value: '6 Orders/Mo', note: '$39 ÷ $7.03 variable savings ($60 AOV)' },
      { label: 'Organic Break-Even vs Etsy', value: '10 Orders/Mo', note: '$39 ÷ $4.11 variable savings ($60 AOV)' },
      { label: '50 Orders/Mo Savings vs eBay', value: `${fmtUsd(g6Matrix[3].monthlyVsEbay)}/mo`, note: '$3,750/yr kept (0% paid CAC)' },
    ],
    sections: [
      {
        id: 'pure-fee-break-even-table',
        heading: 'Pure Fee Break-Even vs Paid Acquisition Reality',
        paragraphs: [
          'Every ecommerce YouTube pitch compares Shopify’s 2.9% + $0.30 card rate against eBay’s 13.6% and Etsy’s 6.5% + 3% stack and declares Shopify an instant winner. That comparison leaves out two massive line items: the $39/month Basic subscription ($29/month billed annually) and Customer Acquisition Cost (CAC).',
          'Marketplaces charge 10% to 15% because they hand you high-intent buyers already typing product keywords into search. Shopify gives you a fast checkout page in an empty room. If you bring existing buyers from TikTok, Instagram, YouTube, SEO, or an email list (0% ad CAC), Shopify’s fixed $39/mo fee amortizes rapidly: by 20 orders/month, Shopify Basic costs $4.13/order vs $6.29 on Etsy and $9.21 on eBay.',
          'Now watch what happens in column 3 below when you have to buy cold traffic on Meta or Google Ads at a 15% CAC (6.67x ROAS — already stronger than most beginner stores achieve): Shopify jumps to $13.13/order at 20 orders/month and $11.96/order at 50 orders/month, losing decisively to organic eBay and Etsy at EVERY single volume tier.',
        ],
        table: {
          caption: 'Shopify Basic ($39/mo) vs eBay & Etsy Total Cost Per $60 Order (8% Sales Tax, $6 Seller Ship)',
          headers: ['Monthly Volume', 'Shopify (0% CAC)', 'Shopify (15% Ad CAC)', 'eBay Organic', 'Etsy Organic', 'Shopify 0% CAC Monthly Savings vs eBay / Etsy'],
          rows: g6Matrix.map((x) => [
            `${x.orders} orders/mo`,
            fmtUsd(x.sh0.totalFees),
            fmtUsd(x.sh15.totalFees),
            fmtUsd(g6Ebay60.totalFees),
            fmtUsd(g6Etsy60.totalFees),
            `${x.monthlyVsEbay >= 0 ? '+' : ''}${fmtUsd(x.monthlyVsEbay)} / ${x.monthlyVsEtsy >= 0 ? '+' : ''}${fmtUsd(x.monthlyVsEtsy)}`,
          ]),
          footnote: 'Shopify Basic = (2.9% × $64.80 + $0.30) + ($39 / orders) + (adRate × $60). Annual billing ($29/mo) trims another $0.50/order at 20 orders.',
        },
      },
      {
        id: 'hybrid-funnel-playbook',
        heading: 'The Hybrid Playbook: Acquire on Marketplaces, Retain on Shopify',
        paragraphs: [
          'The highest-margin solo brands do not treat Shopify vs eBay/Etsy as an either-or religion — they split acquisition from retention. Keep your top-selling products listed on Etsy or eBay so marketplace search acquires first-time buyers with $0 upfront ad risk.',
          'Inside every physical parcel, include a clean packaging card offering 10% off or a free bonus on their next order at your standalone Shopify domain (never message buyers inside Etsy/eBay chat to divert a pending order, which violates marketplace TOS). When a customer reorders on your Shopify store via email or QR code, your CAC is $0.00 and your fee drops from 10.48%–22.48% (Etsy) or 15.35% (eBay) straight down to 3.6%–4.9% all-in.',
        ],
      },
      {
        id: 'shopify-hidden-traps',
        heading: 'Two Shopify Traps That Quietly Erode Your Savings',
        paragraphs: [
          'First, never disable Shopify Payments to run PayPal-only or a third-party processor on the Basic plan: Shopify charges an extra 2.0% third-party transaction surcharge on top of your processor’s 2.9% + $0.30, pushing variable fees past 5.2%.',
          'Second, watch SaaS app bloat. Installing four $19/month Shopify apps (reviews, upsells, email, subscriptions) raises your true fixed monthly overhead from $39/mo to $115/mo — pushing your organic break-even from 10 orders/month vs Etsy all the way up to 28 orders/month. Stick to native Shopify Email (10,000 free sends/mo) and built-in discount codes until you clear $5,000/month.',
        ],
        callout: {
          tone: 'indigo',
          title: 'When to Upgrade From Shopify Basic ($39) to Grow ($105/mo)',
          body: 'Shopify Grow trims card fees by just 0.2% (2.9% -> 2.7%) for an extra $66/month ($105 − $39). Divide $66 by 0.002: pure card-fee break-even requires $33,000/month in gross sales. Do not upgrade early for fee savings alone.',
        },
      },
    ],
    walkAwayTitle: 'When to Walk Away from Shopify Basic',
    walkAwayBullets: [
      'Walk away from Shopify if you sell fewer than 6–10 orders/month and have zero existing email list, social following, or organic search traffic — $39/month plus cold ad spend drains capital.',
      'Walk away from Shopify if you resell one-of-a-kind thrifted or vintage items — single-quantity SKUs cannot scale paid Meta/Google campaigns profitably; use Depop, Mercari, or eBay.',
      'Walk away from stacking $100+/month in Shopify apps before clearing $5,000/month in revenue — app subscriptions silently erase the entire fee discount over Etsy.',
    ],
    faqs: [
      {
        q: 'How many sales per month do I need for Shopify Basic to beat eBay?',
        a: `At $60 AOV with organic traffic (8% tax), Shopify's variable card fee ($2.18) saves $7.03/order vs eBay (${fmtUsd(g6Ebay60.totalFees)}). Covering the $39/mo monthly plan takes 6 orders/month ($29/mo annual takes 5 orders).`,
      },
      {
        q: 'At what ad spend does Shopify become more expensive than Etsy?',
        a: `At 20 monthly orders ($60 AOV), Shopify Basic with 0% CAC costs ${fmtUsd(g6Matrix[2].sh0.totalFees)}/order vs Etsy organic's ${fmtUsd(g6Etsy60.totalFees)} — leaving just $2.16/order (3.6% of AOV) of room for paid ads before Shopify exceeds Etsy organic. Against Etsy 15% Offsite Ads ($15.29), Shopify stays cheaper up to an 18.6% CAC.`,
      },
      {
        q: 'Does annual Shopify billing meaningfully change the break-even?',
        a: 'Yes. Paying annually lowers Shopify Basic from $39/mo to $29/mo ($120/year saved), dropping break-even at $60 AOV from 6 orders to 5 orders vs eBay and from 10 orders to 8 orders vs Etsy.',
      },
    ],
    relatedMarketplaces: ['shopify', 'etsy', 'ebay', 'amazon'],
    relatedComparisons: ['etsy-vs-shopify', 'shopify-vs-ebay', 'amazon-vs-shopify'],
  },
];

export const GUIDE_BY_SLUG: Record<string, GuideRecord> = Object.fromEntries(
  GUIDES.map((g) => [g.slug, g])
);

export function getGuidesForMarketplace(id: MarketplaceId): GuideRecord[] {
  return GUIDES.filter((g) => g.relatedMarketplaces.includes(id));
}
