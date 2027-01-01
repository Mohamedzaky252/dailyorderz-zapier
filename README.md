# dailyorderz-zapier

Official **Zapier CLI** app definition for **DailyOrderz Merchant MCP** (`https://console.dailyorderz.com/api/mcp/v1`) — automate orders, healthy meal subscriptions, B2B supplies, inventory, coupons, reservations, reviews, and reports across **117 strictly tenant-isolated operational tools**.

## Safety Defaults
- Write operations default to **dry-run preview** (`confirm_write: false`).
- Financial gateways, wallets, bank transfers, payouts, online refunds, KYC documents, staff permissions, and platform billing are permanently blocked.
- Manual order, healthy subscription, and B2B supply creation are strictly **Cash-only**.

## Quick Test & Push (Zapier Platform CLI)
```bash
npm test
npm install -g zapier-platform-cli
zapier login
zapier validate
zapier push
```

## License
MIT — https://dailyorderz.com • info@dailyorderz.com
