# FeeShelf

Compare real 2026 net payout across eBay, Etsy, Poshmark, Mercari, Depop, Amazon & Shopify—including tax-on-fee drag, Offsite Ads, and reverse target-net pricing.

**Live Web App:** [https://feeshelf.com/](https://feeshelf.com/)

## Key Highlights
- **Free & Browser-First**: Runs directly in the browser with zero signup required.
- **Fast Edge Delivery**: Built with Astro static generation and Cloudflare Workers.
- **Read-Only MCP Server**: Exposes a public Streamable HTTP Model Context Protocol endpoint at `https://feeshelf.com/mcp` (server card: `https://feeshelf.com/mcp/server-card`).
- **Multilingual Coverage**: Includes localized routes (`/es/`, `/ja/`).

## Local Development
```bash
npm install
npm run dev
npm run build
```

## Configuration
Copy `wrangler.toml` / `wrangler.jsonc` placeholders (`YOUR_CLOUDFLARE_ACCOUNT_ID`, `YOUR_D1_DATABASE_ID`) to your own Cloudflare account before deploying.

---
Website: https://feeshelf.com/
