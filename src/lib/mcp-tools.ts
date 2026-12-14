import type { McpToolDef } from '../../functions/api/_mcp';
import { SITE } from '../config/site';
import {
  DATA_AUDIT_DATE,
  MARKETPLACES,
  MARKETPLACE_BY_ID,
  calculateMarketplaceFee,
  compareAllMarketplaces,
  type FeeInput,
  type MarketplaceId,
} from '../data/marketplaces';

const VALID_IDS: MarketplaceId[] = ['ebay', 'etsy', 'poshmark', 'mercari', 'depop', 'amazon', 'shopify'];
const VALID_EBAY_CATEGORIES = ['standard', 'sneakers150', 'books', 'guitars'] as const;

function num(val: unknown, fallback: number, min = 0, max = 1_000_000): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function parseMarketplaceId(raw: unknown): MarketplaceId | undefined {
  const s = String(raw || '').trim().toLowerCase();
  return (VALID_IDS as string[]).includes(s) ? (s as MarketplaceId) : undefined;
}

function parseEbayCategory(raw: unknown): FeeInput['ebayCategory'] {
  const s = String(raw || '').trim();
  return (VALID_EBAY_CATEGORIES as readonly string[]).includes(s)
    ? (s as FeeInput['ebayCategory'])
    : 'standard';
}

function buildCalcUrl(path: string, input: { price?: number; cogs?: number; ship?: number; tax?: number; platform?: string }): string {
  const params = new URLSearchParams();
  if (typeof input.price === 'number' && Number.isFinite(input.price)) params.set('price', input.price.toFixed(2));
  if (typeof input.cogs === 'number' && Number.isFinite(input.cogs)) params.set('cogs', input.cogs.toFixed(2));
  if (typeof input.ship === 'number' && Number.isFinite(input.ship)) params.set('ship', input.ship.toFixed(2));
  if (typeof input.tax === 'number' && Number.isFinite(input.tax)) params.set('tax', input.tax.toFixed(2));
  if (input.platform) params.set('platform', input.platform);
  const qs = params.toString();
  return `${SITE.url}${path}${qs ? `?${qs}` : ''}`;
}

export const SITE_MCP_QUERIES: string[] = [
  'Compare 2026 seller fees and net profit across eBay, Etsy, Poshmark, Mercari, Depop, Amazon, and Shopify',
  'What minimum listing price do I need on eBay, Etsy, or Poshmark to pocket $25 net profit?',
  'Look up official 2026 marketplace seller fee rules, sales-tax fee drag, and hidden traps',
];

export const SITE_MCP_TOOLS: McpToolDef[] = [
  {
    name: 'compare_marketplace_fees',
    title: 'Compare 2026 Seller Fees Across 7 US Marketplaces',
    description:
      'Calculate and rank net profit, total fees, effective fee percentage, sales-tax fee drag, and break-even price across eBay, Etsy, Poshmark, Mercari, Depop, Amazon, and Shopify using verified 2026 US schedules. Read-only.',
    inputSchema: {
      type: 'object',
      properties: {
        salePrice: {
          type: 'number',
          description: 'Item selling price in USD (required, e.g. 60).',
        },
        cogs: {
          type: 'number',
          description: 'Cost of goods sold / inventory cost in USD (default 0).',
        },
        sellerShippingCost: {
          type: 'number',
          description: 'Actual postage/label cost paid by seller in USD (default 0).',
        },
        buyerShipping: {
          type: 'number',
          description: 'Shipping amount charged to the buyer in USD (default 0).',
        },
        salesTaxPct: {
          type: 'number',
          description: 'Buyer state/local sales tax percentage, 0–15 (default 8).',
        },
        adRatePct: {
          type: 'number',
          description: 'Optional promoted listing / ad spend rate percentage, 0–30 (default 0).',
        },
        etsyOffsiteAds: {
          type: 'boolean',
          description: 'Apply Etsy 15% Offsite Ads fee ($100 cap) (default false).',
        },
        amazonProPlan: {
          type: 'boolean',
          description: 'Use Amazon $39.99/mo Professional Plan instead of $0.99/unit Individual Plan (default false).',
        },
        ebayCategory: {
          type: 'string',
          enum: ['standard', 'sneakers150', 'books', 'guitars'],
          description: 'eBay fee bracket: standard (13.6%), sneakers150 (8% if >=$150), books (15.3%), guitars (6.7%).',
        },
        monthlyOrders: {
          type: 'number',
          description: 'Monthly order volume used to amortize Shopify $39/mo and Amazon Pro $39.99/mo plans (default 20).',
        },
      },
      required: ['salePrice'],
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    handler: (args) => {
      const input: FeeInput = {
        salePrice: num(args.salePrice, 60, 0, 1_000_000),
        cogs: num(args.cogs, 0, 0, 1_000_000),
        sellerShippingCost: num(args.sellerShippingCost, 0, 0, 10_000),
        buyerShipping: num(args.buyerShipping, 0, 0, 10_000),
        salesTaxPct: num(args.salesTaxPct, 8, 0, 15),
        adRatePct: num(args.adRatePct, 0, 0, 30),
        etsyOffsiteAds: Boolean(args.etsyOffsiteAds),
        amazonProPlan: Boolean(args.amazonProPlan),
        ebayCategory: parseEbayCategory(args.ebayCategory),
        monthlyOrders: Math.round(num(args.monthlyOrders, 20, 1, 100_000)),
      };

      const ranked = compareAllMarketplaces(input);
      const best = ranked[0];
      const worst = ranked[ranked.length - 1];
      const spreadUsd = Math.round((best.netProfit - worst.netProfit) * 100) / 100;

      return {
        dataAuditDate: DATA_AUDIT_DATE,
        input,
        winner: {
          id: best.marketplace.id,
          name: best.marketplace.name,
          netProfitUsd: best.netProfit,
          totalFeesUsd: best.totalFees,
          effectiveFeePct: best.effectiveFeePct,
        },
        profitSpreadUsd: spreadUsd,
        interactiveUrl: buildCalcUrl('/', {
          price: input.salePrice,
          cogs: input.cogs,
          ship: input.sellerShippingCost,
          tax: input.salesTaxPct,
        }),
        results: ranked.map((r, index) => ({
          rank: index + 1,
          id: r.marketplace.id,
          name: r.marketplace.name,
          grossCollectedUsd: r.grossCollected,
          salesTaxUsd: r.salesTaxAmount,
          buyerTotalWithTaxUsd: r.buyerTotalWithTax,
          totalFeesUsd: r.totalFees,
          effectiveFeePct: r.effectiveFeePct,
          taxFeeDragUsd: r.taxFeeDrag,
          netPayoutUsd: r.netPayout,
          netProfitUsd: r.netProfit,
          profitMarginPct: r.profitMarginPct,
          roiPct: r.roiPct,
          breakEvenPriceUsd: r.breakEvenPrice,
          breakdown: r.breakdown,
          calculatorUrl: buildCalcUrl(r.marketplace.calcPath, {
            price: input.salePrice,
            cogs: input.cogs,
            ship: input.sellerShippingCost,
            tax: input.salesTaxPct,
            platform: r.marketplace.id,
          }),
        })),
      };
    },
  },
  {
    name: 'solve_target_net_price',
    title: 'Reverse Target-Net Listing Price Solver',
    description:
      'Solve the exact minimum listing price required on each US marketplace (or a single specified marketplace) to pocket a target net profit after 2026 platform fees, sales-tax fee drag, shipping, and COGS. Read-only.',
    inputSchema: {
      type: 'object',
      properties: {
        targetProfit: {
          type: 'number',
          description: 'Desired net profit in USD after COGS, seller shipping, and all fees (required, e.g. 25).',
        },
        cogs: {
          type: 'number',
          description: 'Cost of goods sold in USD (default 0).',
        },
        sellerShippingCost: {
          type: 'number',
          description: 'Seller-paid postage cost in USD (default 0).',
        },
        buyerShipping: {
          type: 'number',
          description: 'Shipping charged separately to buyer in USD (default 0).',
        },
        salesTaxPct: {
          type: 'number',
          description: 'Buyer sales tax percentage, 0–15 (default 8).',
        },
        adRatePct: {
          type: 'number',
          description: 'Optional ad/promoted listing rate percentage, 0–30 (default 0).',
        },
        etsyOffsiteAds: {
          type: 'boolean',
          description: 'Include Etsy 15% Offsite Ads fee (default false).',
        },
        amazonProPlan: {
          type: 'boolean',
          description: 'Use Amazon $39.99/mo Pro Plan share instead of $0.99/unit Individual fee (default false).',
        },
        ebayCategory: {
          type: 'string',
          enum: ['standard', 'sneakers150', 'books', 'guitars'],
          description: 'eBay fee bracket (default standard).',
        },
        monthlyOrders: {
          type: 'number',
          description: 'Monthly orders for Shopify/Amazon Pro subscription amortization (default 20).',
        },
        marketplaceId: {
          type: 'string',
          enum: VALID_IDS,
          description: 'Optional single marketplace ID to solve; omit to solve and rank all 7 platforms.',
        },
      },
      required: ['targetProfit'],
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    handler: (args) => {
      const targetProfit = num(args.targetProfit, 25, 0, 500_000);
      const baseInput: FeeInput = {
        salePrice: 0,
        cogs: num(args.cogs, 0, 0, 1_000_000),
        sellerShippingCost: num(args.sellerShippingCost, 0, 0, 10_000),
        buyerShipping: num(args.buyerShipping, 0, 0, 10_000),
        salesTaxPct: num(args.salesTaxPct, 8, 0, 15),
        adRatePct: num(args.adRatePct, 0, 0, 30),
        etsyOffsiteAds: Boolean(args.etsyOffsiteAds),
        amazonProPlan: Boolean(args.amazonProPlan),
        ebayCategory: parseEbayCategory(args.ebayCategory),
        monthlyOrders: Math.round(num(args.monthlyOrders, 20, 1, 100_000)),
      };

      const requestedId = parseMarketplaceId(args.marketplaceId);
      const targets = requestedId ? [MARKETPLACE_BY_ID[requestedId]] : MARKETPLACES;

      const solved = targets
        .map((m) => {
          const initial = calculateMarketplaceFee(m, baseInput);
          const requiredSalePriceUsd = initial.targetPriceForNet(targetProfit);
          const verified = calculateMarketplaceFee(m, { ...baseInput, salePrice: requiredSalePriceUsd });
          return {
            id: m.id,
            name: m.name,
            requiredSalePriceUsd,
            estimatedFeesUsd: verified.totalFees,
            effectiveFeePct: verified.effectiveFeePct,
            taxFeeDragUsd: verified.taxFeeDrag,
            verifiedNetProfitUsd: verified.netProfit,
            breakEvenPriceUsd: verified.breakEvenPrice,
            calculatorUrl: buildCalcUrl(m.calcPath, {
              price: requiredSalePriceUsd,
              cogs: baseInput.cogs,
              ship: baseInput.sellerShippingCost,
              tax: baseInput.salesTaxPct,
              platform: m.id,
            }),
          };
        })
        .sort((a, b) => a.requiredSalePriceUsd - b.requiredSalePriceUsd);

      return {
        dataAuditDate: DATA_AUDIT_DATE,
        targetProfitUsd: targetProfit,
        costInputs: {
          cogsUsd: baseInput.cogs,
          sellerShippingCostUsd: baseInput.sellerShippingCost,
          buyerShippingUsd: baseInput.buyerShipping,
          salesTaxPct: baseInput.salesTaxPct,
        },
        lowestRequiredPrice: solved[0] || null,
        interactiveUrl: `${SITE.url}/#calculator`,
        platforms: solved,
      };
    },
  },
  {
    name: 'get_marketplace_fee_rules',
    title: 'Get Verified 2026 Marketplace Fee Rules & Hidden Traps',
    description:
      'Return official 2026 US seller fee schedule, sales-tax fee base rules, hidden margin traps, who-should-skip guidance, and official vendor policy links for one or all 7 marketplaces. Read-only.',
    inputSchema: {
      type: 'object',
      properties: {
        marketplaceId: {
          type: 'string',
          enum: VALID_IDS,
          description: 'Optional marketplace ID (ebay, etsy, poshmark, mercari, depop, amazon, shopify). Omit to return all 7.',
        },
      },
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    handler: (args) => {
      const requestedId = parseMarketplaceId(args.marketplaceId);
      const list = requestedId ? [MARKETPLACE_BY_ID[requestedId]] : MARKETPLACES;

      return {
        dataAuditDate: DATA_AUDIT_DATE,
        sourceUrl: `${SITE.url}/`,
        chromeExtensionUrl: `${SITE.url}/extension/`,
        marketplaces: list.map((m) => ({
          id: m.id,
          name: m.name,
          headlineRate: m.headlineRate,
          feeSchedule: {
            listingFeeUsd: m.listingFeeUsd,
            commissionPct: m.commissionPct,
            paymentPct: m.paymentPct,
            paymentFixedUsd: m.paymentFixedUsd,
            monthlySubUsd: m.monthlySubUsd,
            taxesIncludedInFeeBase: m.taxesIncludedInFeeBase,
            shippingIncludedInFeeBase: m.shippingIncludedInFeeBase,
            optionalAdPct: m.optionalAdPct,
            optionalAdLabel: m.optionalAdLabel,
          },
          payoutSpeed: m.payoutSpeed,
          trafficModel: m.trafficModel,
          hiddenTrapLabel: m.hiddenTrapLabel,
          hiddenTrapDetail: m.hiddenTrapDetail,
          bestFor: m.bestFor,
          whoShouldSkip: m.whoShouldSkip,
          categoryNotes: m.categoryNotes,
          officialPolicyUrl: m.officialPolicyUrl,
          officialPolicyLabel: m.officialPolicyLabel,
          calculatorUrl: `${SITE.url}${m.calcPath}`,
        })),
      };
    },
  },
];
