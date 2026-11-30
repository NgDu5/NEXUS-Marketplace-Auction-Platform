# Marketplace rules (auction safety, seller levels, packages, money controls, GHN)

Added on branch `feat/marketplace-rules` (migrations V32 to V35). Everything below is covered by tests: `MarketplaceRulesTest`, `MoneyControlsTest`, `GhnCarrierTest`, `EstimateAndSearchTest`, `AuctionRulesTest`, `SellerLevelRulesTest`.

## 1. Auction price and timing rules (`AuctionRules`)

| Rule | Value | Error code |
|---|---|---|
| Lowest start price | 50.000 VND (`nexus.marketplace.min-start-price`) | `PRICE_TOO_LOW` |
| Bid step | by start price: under 500.000 -> 10.000; under 5 M -> 50.000; under 50 M -> 200.000; otherwise 1.000.000; never above 20 % of the start | `INCREMENT_INVALID` |
| Reserve price (hidden) | at least the start price; the public only sees `reserve_status` NONE / NOT_MET / MET | `RESERVE_INVALID` |
| Buy-it-now (BIN) | at least 130 % of the start and not below the reserve | `BUY_NOW_INVALID` |
| Per-lot value cap | by trust level: 5 M / 20 M / 100 M / 500 M (see section 2); applies to start, reserve, BIN and every bid; the single amount range of the application is still 1.000 to 100.000.000 | `LOT_CAP_EXCEEDED` |
| Against the approved estimate | start 10 % to 100 % of the estimate, reserve and BIN at most 150 % | `ESTIMATE_RANGE` |
| Minimum exposure | a lot of a Wednesday/Friday event must keep 6 h before the event closes (`day-event-min-exposure-minutes`); hand-made demo events are exempt | `LISTING_TOO_LATE` |
| No two bids in a row | the leading bidder cannot bid again (database function `place_bid`) | `BID_CONSECUTIVE` |

Buy-it-now: `POST /api/v1/auctions/{id}/buy-now` (Idempotency-Key). Offered while nobody has bid, or while the highest bid is still under the reserve. It places a bid at the BIN price and settles the lot at once (status WON, `bought_now = true`) through the normal winner-order path (same payment window, same non-payment penalty).

Reserve not met: when the lot ends and the highest bid is under the reserve the status is `RESERVE_NOT_MET`, no order is created and the held unit goes back to stock.

Automatic relist: `autoRelist` (0 to 20, limited by the package) on a lot. When it ends with no bids or below the reserve, the `Jobs` loop (`AuctionService.relist`) creates a new lot with the same prices in the next open event (`relist_of`, `relist_count`), holds one unit again and publishes it. It stops and notifies the seller when the product is no longer tradable, no later event keeps the minimum exposure, the seller's lots per event are used up, or the price rules no longer hold. One relist per ended lot (unique index).

## 2. Seller trust levels and packages (`SellerProgramService`)

The level is earned from sales history (a staff override wins). Money cannot buy it. Staff verify a seller once, when they approve the seller application: that approval marks the seller verified (`seller_profiles`, V39 brings older sellers in line); there is no separate verification request. Staff can still revoke verification (withdrawals then stop) and set a level or the enhanced flag by hand.

| Level | Condition | Per lot | Sales per day | Withdraw per day | Extra hold after completion | Lots per event (cap) |
|---|---|---|---|---|---|---|
| 0 Unverified | only for a seller whose verification was refused or revoked | 5 M | 10 M | 5 M | 4 days | 3 |
| 1 Verified | the seller application was approved (no orders needed; the former levels 0 and 1 are merged) | 20 M | 50 M | 30 M | 2 days | 10 |
| 2 Trusted | 20 orders, complaints under 3 %, 30 days | 100 M | 200 M | 100 M | 0 | 30 |
| 3 Elite | 100 orders, complaints under 1 %, enhanced verification | 500 M | 500 M | 300 M | 0 | 30 |

Packages (paid from the seller's available balance, 30 days, ledger entry `PACKAGE_PURCHASE`, open to every approved seller, no level needed): VIP 199.000 (10 lots, 3 relists), PRO 499.000 (30 lots, 5 relists). A package does not change the commission (8 % for every package). Effective lots per event = the smaller of the package and the level cap.

Endpoints: `GET /seller/program`, `POST /seller/program/packages` (seller); `GET /operations/sellers`, `GET /operations/sellers/{id}/program`, `POST /operations/sellers/{id}/verification` (staff, permission `SELLER.VERIFY`).

Withdrawals need a verified seller (`nexus.marketplace.require-verified-withdrawal`) and stay within the level's daily limit (`WITHDRAWAL_LIMIT`).

## 3. Commission

| Order | Rate | Floor |
|---|---|---|
| Direct sale (old flow) | 5 % (`nexus.platform-fee-bps`) | 0 |
| Auction order (also buy-it-now) | 8 % for every package (`nexus.marketplace.auction-fee-bps`) | 5.000 VND (`auction-min-fee`) |

The rate and the floor are copied onto the order when it is created (`orders.platform_fee_bps`, `orders.platform_fee_min`), so later changes never touch an existing order. The commission is `least(goods, greatest(goods x rate / 10000, floor))` (`PayableRepository.FEE`) and is used by the payable, the pending/held figures and the sales report.

## 4. Money controls (`PayoutControlService`)

The standard flow is unchanged: the seller is paid only after delivery and after the protection window with no complaint (order COMPLETED, no open case, refund or payment review). Added:

* the level's extra hold days (`seller_payables.eligible_at`, and the release job now waits for it; `nexus.marketplace.hold-day-seconds`);
* staff hold of one order for a violation (`POST /operations/orders/{id}/payout-hold`, kind VIOLATION) and release (`POST /operations/payout-holds/{id}/release`, a note is required for a violation);
* high-value review: an order at or above `high-value-review-threshold` (20 M) and a day above the level's sales limit open a hold (HIGH_VALUE_REVIEW / DAILY_LIMIT_REVIEW) that staff release after checking the evidence; queue: `GET /operations/payout-holds?state=OPEN|CLOSED`; the seller sees their own holds at `GET /seller/payout-holds`;
* evidence photos: `POST/GET /orders/{id}/evidence` (seller PACKING while PAID to IN_DELIVERY, buyer UNBOXING while IN_DELIVERY/DELIVERED, at most 6 per side); a shipment of a high-value order needs one packing photo (`EVIDENCE_REQUIRED`). Photos only (PNG, JPEG, WebP up to 2 MB) because the media module accepts nothing else.

## 5. GHN carrier (`nexus.carrier.provider=ghn`)

Default is still the simulator. With `ghn` the seller's "create shipment" calls GHN `shipping-order/create` (insurance value capped at 5.000.000 by GHN), the shipment is `carrier_code=GHN`, `provider_mode=SANDBOX|LIVE`, tracking code = GHN order code. Delivery moves by the webhook `POST /api/v1/integrations/carrier/GHN/webhook` (header `X-Nexus-Webhook-Token` must equal `nexus.carrier.ghn.webhook-token`) and, as a safety net, by polling `shipping-order/detail` every `nexus.carrier.ghn.sync-minutes` (10 in the application, 5 in `compose.yml`). GHN statuses map to the five Nexus delivery states; skipped steps are applied one at a time (`GhnStatus.path`); `delivery_fail`, returns, damage and lost become DELIVERY_FAILED, which opens the existing delivery-failure case.

Needs from the shop operator (done by hand on the GHN site): the staging Token and ShopId from https://developer.ghn.dev (phone sign-in with OTP), a public URL for the webhook (the existing ngrok tunnel can serve it), and the same token configured as a custom header at GHN. Variables: `NEXUS_CARRIER_PROVIDER`, `NEXUS_CARRIER_GHN_BASE_URL`, `NEXUS_CARRIER_GHN_TOKEN`, `NEXUS_CARRIER_GHN_SHOP_ID`, `NEXUS_CARRIER_GHN_WEBHOOK_TOKEN`, `NEXUS_CARRIER_GHN_MODE`, `NEXUS_CARRIER_GHN_SYNC_MINUTES`, and the pickup point `NEXUS_CARRIER_GHN_FROM_NAME / _PHONE / _ADDRESS / _WARD / _PROVINCE`.

Pickup point: a new GHN shop has no registered address and GHN refuses its orders (`FROM_ADDRESS_CONVERT_FAIL`). When `NEXUS_CARRIER_GHN_FROM_ADDRESS` is set, every order carries that platform warehouse as `from_*` (names resolved to GHN's spelling, `is_new_from_address`); when it is empty, GHN uses the address registered on the shop. The ward must belong to the province (a mismatch is `FROM_ADDRESS_CONFLICT`).

Staging vs live: `provider_mode` is `SANDBOX` (staging gateway, `NEXUS_CARRIER_GHN_MODE=SANDBOX`) or `LIVE`. GHN staging orders are mock and never move by themselves, so for the demo staff may advance a SANDBOX shipment with the simulated-event endpoint; a LIVE shipment can only be moved by the carrier (webhook or sync), the endpoint answers 404.

Address names: our address book says "Thành phố Hồ Chí Minh" / "Phường Sài Gòn", GHN's two-level master data says "Hồ Chí Minh" and its own ward spelling. `HttpGhnApi.resolve` reads the 34 provinces and the wards of the province once (`v3/master-data`), matches by normalized name and extension names (`GhnNames`), caches the result and sends GHN's spelling; if GHN cannot be asked, the names go through unchanged. 
Pickup point and shipping fee (V36): a seller's pickup point (`user_addresses`) now has the same structured address as the buyer's address book (`province_code`, `ward_code`, `street_line`; the full text is built from them and kept as the order snapshot); old free-text rows keep working and the form asks the seller to pick the province and ward. GHN picks the parcel up at the seller's default pickup point when it is structured, otherwise at the platform warehouse from the settings. The shipping fee shown at checkout is GHN's own price for that parcel from that pickup point to the buyer's address (`shipping-order/preview`, nothing is created at GHN); it is signed into the quote reference (`expires.fee.signature`) so checkout charges exactly what was shown, the order stores it (`orders.shipping_fee`), and the quote `mode` says `GHN`, `ESTIMATE` (GHN did not answer, flat 30.000 fee) or `SIMULATED`. An auction lot keeps its own flat fee.

Demo carrier (`nexus.carrier.demo-auto`, default off): GHN staging orders never move, so with the switch on the platform plays the carrier for SANDBOX shipments only (never LIVE): picked at once when the GHN order is created, in transit after `demo-transit-seconds` (30) and delivered after `demo-delivered-seconds` (60), counted from creation, through the same path as a real GHN event (`GhnDemoAutoTest`). The buyer still confirms receipt by hand. `shipments.carrier_status` (V37) keeps GHN's own status word (webhook, sync or demo) and the screens show it in Vietnamese next to the four delivery steps; the tracking code is shown to buyer and seller with a note that it is for looking the parcel up on GHN's own site.

Public door: `ipn-tunnel/ipn-proxy.mjs` now lets exactly two requests in from the internet, VNPAY IPN (GET) and the GHN webhook (POST, 64 KB, the `X-Nexus-Webhook-Token` header is forwarded and checked by the backend); everything else is 404. Real-account check: `python tools/ghn_smoke.py` (read only: token, shops, master data) and `python tools/ghn_smoke.py --create` (quotes nothing, creates and cancels one staging order).

Verification: against a local stand-in (`GhnCarrierTest`, headers, body, idempotency, address names, webhook, polling) and against the real GHN STAGING gateway (`GhnLiveSmokeTest`, runs only when `NEXUS_CARRIER_GHN_TOKEN` is in the environment; and `tools/ghn_smoke.py`): the token and shop are accepted, the 34 provinces and the wards of Hồ Chí Minh are read, an order is created, the same `client_order_code` returns the same order (retry-safe), the detail is read and the order is cancelled. Not yet exercised: a GHN webhook delivered through the public tunnel (needs the ngrok auth token and the webhook registered at developer.ghn.dev) and a complete paid order through the app. Known limits: the pickup point is the platform warehouse from the settings (a seller's own pickup address is free text, not structured), the fee quote at checkout is still the flat 30.000, `insurance_value` is capped at 5.000.000 by GHN, new two-level addresses are sent by name (`is_new_to_address`). The token lives only in `BE/.env.docker` (git-ignored); rotate it at developer.ghn.dev if it was ever shown in a chat or screenshot.

## 6. Catalog

An auction product (`saleMode=AUCTION`) takes `estimatedValue` (50.000 to 100.000.000) and `estimateBasis` (10+ characters) that staff review with the product (changing them sends an approved product back to review); `nexus.marketplace.require-estimate` (default true; the automated suite sets false because its helpers create auction products without one). `condition` is optional (defaults to NEW). The catalog search also matches the seller's name.

## 7. Configuration summary

`nexus.marketplace.*`: `auction-fee-bps`, `auction-min-fee`, `min-start-price`, `start-min-percent-of-estimate`, `start-max-percent-of-estimate`, `buy-now-min-percent-of-start`, `buy-now-max-percent-of-estimate`, `day-event-min-exposure-minutes`, `hold-day-seconds`, `high-value-review-threshold`, `package-days`, `require-verified-withdrawal`, `require-estimate`. The automated suite relaxes the ones that would slow or block its generic helpers (`src/test/resources/application.properties`) and each new test class switches the rule it tests back on with `@TestPropertySource`.

## Category fields (V40)

`categories.attribute_schema` (jsonb array of `{key,label,type: text|number|select,required,options}`) lists the fields of a category; `products.attributes` (jsonb object) stores the seller's answers. `GET /categories` returns `attribute_schema`. An auction product of a category with a schema must fill its required fields (`CatalogService.checkAttributes`): unknown keys, a non-numeric year or a choice outside the options are refused (422), and no free-text `estimateBasis` is needed. The category `OTHER` ("Khác") and any admin-created category have an empty schema and keep the free-text basis (10 to 500 characters). Changing the fields of an approved product sends it back to moderation. Moderation rows and product responses carry `attributes`.
