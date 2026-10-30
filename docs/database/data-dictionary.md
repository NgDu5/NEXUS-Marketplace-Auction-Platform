# Data dictionary

Generated from the live database by `BE/scripts/gen-schema-docs.py`. Types are PostgreSQL types; money is integer VND (`bigint`); `*` marks NOT NULL. Constraint expressions are shown as the database stores them.

## `account_role_migration`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| user_id | uuid | * |  | PK |
| previous_roles | text[] | * |  |  |
| assigned_role | text | * |  |  |
| rule | text | * |  |  |
| migrated_at | timestamp with time zone | * | clock_timestamp() |  |

- trigger `immutable_account_role_migration` → `deny_history_change()`

## `admin_provinces`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| code | text | * |  | PK |
| name | text | * |  |  |
| supported | boolean | * | false |  |

## `admin_wards`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| code | text | * |  | PK |
| province_code | text | * |  | FK → admin_provinces.code |
| name | text | * |  |  |

- composite constraint admin_wards_uq1: (code, province_code)

## `auction_events`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| slot_key | text | * |  | UNIQUE |
| kind | text | * |  |  |
| starts_at | timestamp with time zone | * |  |  |
| base_ends_at | timestamp with time zone | * |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- check `auction_events_kind_values`: CHECK ((kind = ANY (ARRAY['WEDNESDAY'::text, 'FRIDAY'::text, 'DEMO'::text])))
- check `auction_events_window`: CHECK ((base_ends_at > starts_at))
- check `auction_events_slot_shape`: CHECK ((slot_key ~ '^(WED|FRI|DEMO)-[0-9A-Za-z:_-]+$'::text))
- trigger `immutable_auction_events` → `deny_history_change()`

## `auction_extensions`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| auction_id | uuid | * |  | FK → auctions.id |
| bid_id | uuid | * |  | FK → bids.id, UNIQUE |
| previous_ends_at | timestamp with time zone | * |  |  |
| new_ends_at | timestamp with time zone | * |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- check `auction_extensions_step`: CHECK ((new_ends_at = (previous_ends_at + '00:01:00'::interval)))
- trigger `immutable_auction_extensions` → `deny_history_change()`

## `auctions`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK, FK → bids.auction_id, FK → bids.auction_id |
| product_id | uuid | * |  | FK → products.id |
| creation_key | text | * |  |  |
| request_hash | text | * |  |  |
| status | text | * |  |  |
| starting_price | bigint | * |  |  |
| bid_increment | bigint | * |  |  |
| starts_at | timestamp with time zone | * |  |  |
| ends_at | timestamp with time zone | * |  |  |
| highest_bid_id | uuid | yes |  | FK → bids.id |
| winning_bid_id | uuid | yes |  | FK → bids.id |
| sku_snapshot | text | * |  |  |
| product_title_snapshot | text | * |  |  |
| product_description_snapshot | text | * |  |  |
| condition_snapshot | text | * |  |  |
| image_ref_snapshot | text | * |  |  |
| product_version_snapshot | integer | * |  |  |
| shipping_fee_snapshot | bigint | * |  |  |
| shipping_quote_reference | text | * |  |  |
| pickup_address_id | uuid | * |  | FK → user_addresses.id |
| pickup_contact_name_snapshot | text | * |  |  |
| pickup_contact_phone_snapshot | text | * |  |  |
| pickup_address_snapshot | text | * |  |  |
| settled_at | timestamp with time zone | yes |  |  |
| winner_payment_due_at | timestamp with time zone | yes |  |  |
| version | integer | * | 1 |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| cancelled_at | timestamp with time zone | yes |  |  |
| cancelled_by | uuid | yes |  | FK → users.id |
| cancel_reason | text | yes |  |  |
| event_id | uuid | yes |  | FK → auction_events.id |
| published_at | timestamp with time zone | yes |  |  |
| result_ready_at | timestamp with time zone | yes |  |  |
| payment_window_seconds | integer | yes |  |  |

- composite constraint auctions_uq1: (product_id, creation_key)
- partial unique index `auctions_one_open_product` (product_id) WHERE (status = ANY (ARRAY['SCHEDULED'::text, 'ACTIVE'::text]))
- check `auctions_request_hash_check`: CHECK ((request_hash ~ '^[0-9a-f]{64}$'::text))
- check `auctions_status_check`: CHECK ((status = ANY (ARRAY['DRAFT'::text, 'SCHEDULED'::text, 'ACTIVE'::text, 'WON'::text, 'NO_BIDS'::text, 'CANCELLED'::text, 'PAYMENT_EXPIRED'::text])))
- check `auctions_starting_price_check`: CHECK ((starting_price > 0))
- check `auctions_bid_increment_check`: CHECK ((bid_increment > 0))
- check `auctions_condition_snapshot_check`: CHECK ((condition_snapshot = ANY (ARRAY['NEW'::text, 'USED'::text])))
- check `auctions_product_version_snapshot_check`: CHECK ((product_version_snapshot > 0))
- check `auctions_shipping_fee_snapshot_check`: CHECK ((shipping_fee_snapshot >= 0))
- check `auctions_version_check`: CHECK ((version > 0))
- check `auctions_check1`: CHECK ((((status = ANY (ARRAY['WON'::text, 'PAYMENT_EXPIRED'::text])) AND (winning_bid_id IS NOT NULL) AND (settled_at IS NOT NULL) AND (winner_payment_due_at IS NOT NULL)) OR ((status <> ALL (ARRAY['WON'::text, 'PAYMENT_EXPIRED'::text])) AND (winning_bid_id IS NULL) AND (settled_at IS NULL) AND (winner_payment_due_at IS NULL))))
- check `auctions_check`: CHECK ((ends_at > starts_at))
- check `auctions_cancel_check`: CHECK (((status = 'CANCELLED'::text) = ((cancelled_at IS NOT NULL) AND (cancel_reason IS NOT NULL))))
- check `auctions_deadline_from_result`: CHECK (((result_ready_at IS NULL) OR ((payment_window_seconds IS NOT NULL) AND (payment_window_seconds > 0) AND (winner_payment_due_at = (result_ready_at + ((payment_window_seconds)::double precision * '00:00:01'::interval))))))
- trigger `consistency_auctions` → `guard_consistency()`
- trigger `new_auction_action` → `guard_new_action()`
- trigger `retain_auctions` → `deny_history_change()`
- trigger `state_auctions` → `guard_state_change()`

## `audit_logs`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| event_key | text | * |  | UNIQUE |
| actor_id | uuid | yes |  | FK → users.id |
| actor_kind | text | * |  |  |
| action | text | * |  |  |
| product_id | uuid | yes |  | FK → products.id |
| order_id | uuid | yes |  | FK → orders.id |
| payment_id | uuid | yes |  | FK → payments.id |
| auction_id | uuid | yes |  | FK → auctions.id |
| reservation_id | uuid | yes |  | FK → inventory_reservations.id |
| shipment_id | uuid | yes |  | FK → shipments.id |
| old_state | text | yes |  |  |
| new_state | text | yes |  |  |
| reason | text | yes |  |  |
| correlation_id | uuid | * |  |  |
| details | text | * |  |  |
| occurred_at | timestamp with time zone | * | clock_timestamp() |  |

- check `audit_logs_actor_kind_check`: CHECK ((actor_kind = ANY (ARRAY['USER'::text, 'SYSTEM'::text])))
- check `audit_logs_check`: CHECK ((((actor_kind = 'USER'::text) AND (actor_id IS NOT NULL)) OR ((actor_kind = 'SYSTEM'::text) AND (actor_id IS NULL))))
- trigger `immutable_audit_logs` → `deny_history_change()`

## `auth_sessions`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| user_id | uuid | * |  | FK → users.id |
| refresh_token_hash | text | * |  | UNIQUE |
| issued_at | timestamp with time zone | * | clock_timestamp() |  |
| last_seen_at | timestamp with time zone | * | clock_timestamp() |  |
| expires_at | timestamp with time zone | * |  |  |
| revoked_at | timestamp with time zone | yes |  |  |
| version | integer | * | 1 |  |

- check `auth_sessions_version_check`: CHECK ((version > 0))
- check `auth_sessions_check`: CHECK (((expires_at > issued_at) AND ((revoked_at IS NULL) OR (revoked_at >= issued_at))))
- check `auth_sessions_refresh_token_hash_check`: CHECK ((refresh_token_hash ~ '^[0-9a-f]{64}$'::text))
- trigger `freeze_auth_sessions` → `freeze_auth_sessions()`

## `auth_throttle`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| scope | text | * |  | PK |
| key_hash | text | * |  | PK |
| window_started_at | timestamp with time zone | * | clock_timestamp() |  |
| attempts | integer | * | 0 |  |
| blocked_until | timestamp with time zone | yes |  |  |

- check `auth_throttle_attempts_check`: CHECK ((attempts >= 0))

## `bid_suspension_violations`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| suspension_id | uuid | * |  | PK, FK → buyer_bid_suspensions.id |
| penalty_entry_id | uuid | * |  | PK, FK → reputation_ledger.id |

- trigger `immutable_bid_suspension_violations` → `deny_history_change()`

## `bids`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| auction_id | uuid | * |  | FK → auctions.id |
| bidder_id | uuid | * |  | FK → users.id |
| sequence_number | integer | * |  |  |
| amount | bigint | * |  |  |
| request_key | text | * |  |  |
| request_hash | text | * |  |  |
| accepted_at | timestamp with time zone | * | clock_timestamp() |  |

- composite constraint bids_uq1: (auction_id, sequence_number)
- composite constraint bids_uq2: (bidder_id, request_key)
- composite constraint bids_uq3: (id, auction_id)
- check `bids_sequence_number_check`: CHECK ((sequence_number > 0))
- check `bids_amount_check`: CHECK ((amount > 0))
- check `bids_request_hash_check`: CHECK ((request_hash ~ '^[0-9a-f]{64}$'::text))
- trigger `consistency_bids` → `guard_consistency()`
- trigger `immutable_bids` → `deny_history_change()`
- trigger `new_bid_action` → `guard_new_action()`

## `buyer_bid_suspensions`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| user_id | uuid | * |  | FK → users.id |
| triggering_entry_id | uuid | * |  | FK → reputation_ledger.id, UNIQUE |
| trigger_at | timestamp with time zone | * |  |  |
| starts_at | timestamp with time zone | * | clock_timestamp() |  |
| blocked_until | timestamp with time zone | * |  |  |
| reason | text | * |  |  |
| lifted_at | timestamp with time zone | yes |  |  |
| lift_reason | text | yes |  |  |
| lifted_by_entry_id | uuid | yes |  | FK → reputation_ledger.id |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- check `bid_suspension_seven_days`: CHECK ((blocked_until = (starts_at + '7 days'::interval)))
- check `bid_suspension_lift_shape`: CHECK (((lifted_at IS NULL) = (lift_reason IS NULL)))
- trigger `retain_buyer_bid_suspensions` → `deny_history_change()`
- trigger `suspension_only_lifts` → `guard_suspension_change()`

## `buyer_reputation`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| user_id | uuid | * |  | PK, FK → users.id |
| score | integer | * | 100 |  |
| version | integer | * | 1 |  |
| updated_at | timestamp with time zone | * | clock_timestamp() |  |

- check `buyer_reputation_range`: CHECK (((score >= 0) AND (score <= 100)))
- trigger `consistency_buyer_reputation` → `guard_reputation_consistency()`

## `cart_items`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| cart_id | uuid | * |  | FK → carts.id |
| product_id | uuid | * |  | FK → products.id |
| quantity | integer | * |  |  |
| added_at | timestamp with time zone | * | clock_timestamp() |  |

- composite constraint cart_items_uq1: (cart_id, product_id)
- check `cart_items_quantity_check`: CHECK ((quantity > 0))
- trigger `consistency_cart_items` → `guard_consistency()`

## `carts`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| user_id | uuid | * |  | FK → users.id, UNIQUE |
| version | integer | * | 1 |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| updated_at | timestamp with time zone | * | clock_timestamp() |  |

- check `carts_version_check`: CHECK ((version > 0))

## `case_evidence`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| case_id | uuid | * |  | FK → order_cases.id |
| added_by | uuid | * |  | FK → users.id |
| ref | text | * |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- check `case_evidence_ref_check`: CHECK ((ref ~ '^(/assets/|https://)'::text))
- trigger `immutable_case_evidence` → `deny_history_change()`

## `case_notes`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| case_id | uuid | * |  | FK → order_cases.id |
| author_id | uuid | yes |  | FK → users.id |
| kind | text | * |  |  |
| body | text | * |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- check `case_notes_kind_check`: CHECK ((kind = ANY (ARRAY['BUYER'::text, 'SELLER'::text, 'STAFF'::text, 'SYSTEM'::text])))
- check `case_notes_body_check`: CHECK ((length(btrim(body)) > 0))
- trigger `immutable_case_notes` → `deny_history_change()`

## `categories`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| code | text | * |  | UNIQUE |
| name | text | * |  |  |
| status | text | * |  |  |
| version | integer | * | 1 |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- check `categories_status_check`: CHECK ((status = ANY (ARRAY['ACTIVE'::text, 'INACTIVE'::text])))
- check `categories_version_check`: CHECK ((version > 0))
- trigger `retain_categories` → `deny_history_change()`

## `delivery_addresses`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| user_id | uuid | * |  | FK → users.id |
| label | character varying(100) | * |  |  |
| recipient_name | character varying(150) | * |  |  |
| recipient_phone | character varying(15) | * |  |  |
| province_code | text | * |  | FK → admin_wards.province_code |
| ward_code | text | * |  | FK → admin_wards.code |
| street_line | text | * |  |  |
| is_default | boolean | * | false |  |
| is_active | boolean | * | true |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| updated_at | timestamp with time zone | * | clock_timestamp() |  |

- composite constraint delivery_addresses_uq1: (id, user_id)
- partial unique index `delivery_addresses_one_default` (user_id) WHERE (is_default AND is_active)
- check `delivery_addresses_check`: CHECK (((NOT is_default) OR is_active))
- check `delivery_addresses_recipient_phone_check`: CHECK (((recipient_phone)::text ~ '^0[0-9]{9}$'::text))
- check `delivery_addresses_check1`: CHECK (((length(btrim((label)::text)) > 0) AND (length(btrim((recipient_name)::text)) > 1) AND (length(btrim(street_line)) > 4) AND (street_line ~ '[A-Za-zÀ-ỹ]'::text)))
- trigger `freeze_delivery_address_owner` → `freeze_delivery_address_owner()`
- trigger `retain_delivery_addresses` → `deny_history_change()`

## `inventory_movements`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| product_id | uuid | * |  | FK → products.id |
| reservation_id | uuid | yes |  | FK → inventory_reservations.id |
| actor_id | uuid | yes |  | FK → users.id |
| kind | text | * |  |  |
| quantity | integer | * |  |  |
| delta_on_hand | integer | * |  |  |
| delta_reserved | integer | * |  |  |
| operation_key | text | * |  | UNIQUE |
| request_hash | text | * |  |  |
| reason | text | * |  |  |
| occurred_at | timestamp with time zone | * | clock_timestamp() |  |

- partial unique index `inventory_one_phase_effect` (reservation_id, kind) WHERE (reservation_id IS NOT NULL)
- check `inventory_movements_kind_check`: CHECK ((kind = ANY (ARRAY['INTAKE'::text, 'ADJUST'::text, 'RESERVE'::text, 'TRANSFER'::text, 'RELEASE'::text, 'SHIP'::text])))
- check `inventory_movements_quantity_check`: CHECK ((quantity > 0))
- check `inventory_movements_request_hash_check`: CHECK ((request_hash ~ '^[0-9a-f]{64}$'::text))
- check `inventory_movements_check`: CHECK ((((kind = 'INTAKE'::text) AND (reservation_id IS NULL) AND (delta_on_hand = quantity) AND (delta_reserved = 0)) OR ((kind = 'ADJUST'::text) AND (reservation_id IS NULL) AND (abs((delta_on_hand)::bigint) = quantity) AND (delta_reserved = 0)) OR ((kind = 'RESERVE'::text) AND (reservation_id IS NOT NULL) AND (delta_on_hand = 0) AND (delta_reserved = quantity)) OR ((kind = 'TRANSFER'::text) AND (reservation_id IS NOT NULL) AND (delta_on_hand = 0) AND (delta_reserved = 0)) OR ((kind = 'RELEASE'::text) AND (reservation_id IS NOT NULL) AND (delta_on_hand = 0) AND (delta_reserved = (- quantity))) OR ((kind = 'SHIP'::text) AND (reservation_id IS NOT NULL) AND (delta_on_hand = (- quantity)) AND (delta_reserved = (- quantity)))))
- trigger `consistency_inventory_movements` → `guard_consistency()`
- trigger `immutable_inventory_movements` → `deny_history_change()`

## `inventory_reservations`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| product_id | uuid | * |  | FK → products.id |
| order_item_id | uuid | yes |  | FK → order_items.id, UNIQUE |
| auction_id | uuid | yes |  | FK → auctions.id, UNIQUE |
| quantity | integer | * |  |  |
| status | text | * |  |  |
| expires_at | timestamp with time zone | yes |  |  |
| confirmed_at | timestamp with time zone | yes |  |  |
| transferred_at | timestamp with time zone | yes |  |  |
| released_at | timestamp with time zone | yes |  |  |
| shipped_at | timestamp with time zone | yes |  |  |
| release_reason | text | yes |  |  |
| creation_key | text | * |  | UNIQUE |
| request_hash | text | * |  |  |
| version | integer | * | 1 |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- check `inventory_reservations_quantity_check`: CHECK ((quantity > 0))
- check `inventory_reservations_status_check`: CHECK ((status = ANY (ARRAY['HELD'::text, 'CONFIRMED'::text, 'RELEASED'::text, 'SHIPPED'::text])))
- check `inventory_reservations_request_hash_check`: CHECK ((request_hash ~ '^[0-9a-f]{64}$'::text))
- check `inventory_reservations_version_check`: CHECK ((version > 0))
- check `inventory_reservations_check`: CHECK (((order_item_id IS NOT NULL) OR (auction_id IS NOT NULL)))
- check `inventory_reservations_check1`: CHECK (((transferred_at IS NOT NULL) = ((order_item_id IS NOT NULL) AND (auction_id IS NOT NULL))))
- check `inventory_reservations_check2`: CHECK ((((status = 'RELEASED'::text) = (released_at IS NOT NULL)) AND ((status <> 'RELEASED'::text) OR (release_reason IS NOT NULL))))
- check `inventory_reservations_check3`: CHECK (((status = 'SHIPPED'::text) = (shipped_at IS NOT NULL)))
- check `inventory_reservations_check4`: CHECK (((status <> ALL (ARRAY['CONFIRMED'::text, 'SHIPPED'::text])) OR ((confirmed_at IS NOT NULL) AND (expires_at IS NULL))))
- trigger `consistency_inventory_reservations` → `guard_consistency()`
- trigger `freeze_inventory_reservations` → `freeze_inventory_reservations()`
- trigger `retain_inventory_reservations` → `deny_history_change()`
- trigger `state_inventory_reservations` → `guard_state_change()`

## `invoices`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| order_id | uuid | * |  | FK → orders.id, UNIQUE |
| invoice_number | character varying(100) | * |  | UNIQUE |
| document_kind | character varying(30) | * | 'DEMO_TRANSACTION_RECEIPT'::character varying |  |
| issued_at | timestamp with time zone | * | clock_timestamp() |  |
| seller_name_snapshot | text | * |  |  |
| buyer_name_snapshot | text | * |  |  |
| seller_address_snapshot | text | * |  |  |
| buyer_address_snapshot | text | * |  |  |

- check `invoices_document_kind_check`: CHECK (((document_kind)::text = 'DEMO_TRANSACTION_RECEIPT'::text))
- trigger `immutable_invoices` → `deny_history_change()`
- trigger `new_invoice` → `guard_invoice()`

## `media_files`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| owner_id | uuid | * |  | FK → users.id |
| content_type | text | * |  |  |
| size_bytes | integer | * |  |  |
| sha256 | text | * |  |  |
| data | bytea | * |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- check `media_files_content_type_check`: CHECK ((content_type = ANY (ARRAY['image/png'::text, 'image/jpeg'::text, 'image/webp'::text])))
- check `media_files_size_bytes_check`: CHECK (((size_bytes >= 1) AND (size_bytes <= 2097152)))
- check `media_files_sha256_check`: CHECK ((sha256 ~ '^[0-9a-f]{64}$'::text))
- check `media_files_check`: CHECK ((length(data) = size_bytes))
- trigger `immutable_media_files` → `deny_history_change()`

## `notifications`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| user_id | uuid | * |  | FK → users.id |
| kind | text | * |  |  |
| entity_type | text | yes |  |  |
| entity_id | uuid | yes |  |  |
| title | text | * |  |  |
| body | text | * |  |  |
| event_key | text | * |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| read_at | timestamp with time zone | yes |  |  |

- composite constraint notifications_uq1: (user_id, event_key)
- check `notifications_check`: CHECK (((length(btrim(title)) > 0) AND (length(btrim(body)) > 0)))
- check `notifications_check1`: CHECK (((read_at IS NULL) OR (read_at >= created_at)))
- trigger `retain_notifications` → `deny_history_change()`
- trigger `state_notifications` → `guard_notification()`

## `order_cases`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| order_id | uuid | * |  | FK → orders.id |
| case_type | text | * |  |  |
| status | text | * |  |  |
| opened_by | uuid | yes |  | FK → users.id |
| opened_at | timestamp with time zone | * | clock_timestamp() |  |
| summary | text | * |  |  |
| complaint_kind | text | yes |  |  |
| detail | text | yes |  |  |
| seller_response | text | yes |  |  |
| seller_responded_at | timestamp with time zone | yes |  |  |
| assigned_to | uuid | yes |  | FK → users.id |
| assigned_at | timestamp with time zone | yes |  |  |
| due_at | timestamp with time zone | yes |  |  |
| return_status | text | yes |  |  |
| return_note | text | yes |  |  |
| return_updated_at | timestamp with time zone | yes |  |  |
| decision | text | yes |  |  |
| decision_note | text | yes |  |  |
| decided_by | uuid | yes |  | FK → users.id |
| decided_at | timestamp with time zone | yes |  |  |
| version | integer | * | 1 |  |

- partial unique index `order_cases_one_open` (order_id, case_type) WHERE (status <> 'RESOLVED'::text)
- check `order_cases_return_status_check`: CHECK ((return_status = ANY (ARRAY['REQUESTED'::text, 'SHIPPED_BACK'::text, 'RECEIVED'::text])))
- check `order_cases_complaint_kind_check`: CHECK ((complaint_kind = ANY (ARRAY['DAMAGED'::text, 'NOT_AS_DESCRIBED'::text, 'MISSING_ITEM'::text, 'NOT_RECEIVED'::text, 'OTHER'::text])))
- check `order_cases_case_type_check`: CHECK ((case_type = ANY (ARRAY['COMPLAINT'::text, 'CANCEL_REQUEST'::text, 'DELIVERY_FAILURE'::text, 'SELLER_OVERDUE'::text, 'SELLER_UNAVAILABLE'::text])))
- check `order_cases_status_check`: CHECK ((status = ANY (ARRAY['OPEN'::text, 'IN_REVIEW'::text, 'AWAITING_RETURN'::text, 'RESOLVED'::text])))
- check `order_cases_version_check`: CHECK ((version > 0))
- check `order_cases_summary_check`: CHECK ((length(btrim(summary)) > 0))
- check `order_cases_check`: CHECK (((status = 'RESOLVED'::text) = ((decision IS NOT NULL) AND (decided_at IS NOT NULL))))
- check `order_cases_check1`: CHECK (((assigned_to IS NULL) = (assigned_at IS NULL)))
- check `order_cases_check2`: CHECK (((case_type <> 'COMPLAINT'::text) OR (complaint_kind IS NOT NULL)))
- check `order_cases_check3`: CHECK (((status <> 'AWAITING_RETURN'::text) OR (return_status IS NOT NULL)))
- trigger `retain_order_cases` → `deny_history_change()`
- trigger `state_order_cases` → `guard_case_state()`

## `order_items`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| order_id | uuid | * |  | FK → orders.id |
| product_id | uuid | * |  | FK → products.id |
| line_number | integer | * |  |  |
| quantity | integer | * |  |  |
| sku_snapshot | text | * |  |  |
| product_title_snapshot | text | * |  |  |
| product_description_snapshot | text | * |  |  |
| condition_snapshot | text | * |  |  |
| image_ref_snapshot | text | * |  |  |
| unit_price_snapshot | bigint | * |  |  |
| product_version_snapshot | integer | * |  |  |

- composite constraint order_items_uq1: (order_id, line_number)
- composite constraint order_items_uq2: (order_id, product_id)
- check `order_items_line_number_check`: CHECK ((line_number > 0))
- check `order_items_quantity_check`: CHECK ((quantity > 0))
- check `order_items_condition_snapshot_check`: CHECK ((condition_snapshot = ANY (ARRAY['NEW'::text, 'USED'::text])))
- check `order_items_unit_price_snapshot_check`: CHECK ((unit_price_snapshot > 0))
- check `order_items_product_version_snapshot_check`: CHECK ((product_version_snapshot > 0))
- trigger `consistency_order_items` → `guard_consistency()`
- trigger `immutable_order_items` → `deny_history_change()`

## `orders`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| order_number | text | * |  | UNIQUE |
| buyer_id | uuid | * |  | FK → users.id |
| seller_id | uuid | * |  | FK → users.id, FK → user_addresses.user_id |
| source | text | * |  |  |
| auction_id | uuid | yes |  | FK → auctions.id, UNIQUE |
| checkout_key | text | yes |  |  |
| request_hash | text | yes |  |  |
| status | text | * |  |  |
| payment_review_status | text | * |  |  |
| payment_review_reason | text | yes |  |  |
| payment_review_opened_at | timestamp with time zone | yes |  |  |
| total_amount | bigint | * |  |  |
| shipping_fee | bigint | * |  |  |
| shipping_quote_reference | text | * |  |  |
| payment_due_at | timestamp with time zone | * |  |  |
| recipient_name | text | * |  |  |
| recipient_phone | text | * |  |  |
| delivery_address | text | * |  |  |
| delivery_country | text | * |  |  |
| pickup_address_id | uuid | * |  | FK → user_addresses.id |
| pickup_contact_name_snapshot | text | * |  |  |
| pickup_contact_phone_snapshot | text | * |  |  |
| pickup_address_snapshot | text | * |  |  |
| paid_at | timestamp with time zone | yes |  |  |
| completed_at | timestamp with time zone | yes |  |  |
| cancelled_at | timestamp with time zone | yes |  |  |
| cancel_reason | text | yes |  |  |
| version | integer | * | 1 |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| seller_name_snapshot | text | * |  |  |
| payment_review_resolved_at | timestamp with time zone | yes |  |  |
| payment_review_resolved_by | uuid | yes |  | FK → users.id |
| payment_review_resolution | text | yes |  |  |
| payment_review_note | text | yes |  |  |
| delivery_address_id | uuid | yes |  | FK → delivery_addresses.id |
| delivery_province_code | text | yes |  |  |
| delivery_province_name | text | yes |  |  |
| delivery_ward_code | text | yes |  |  |
| delivery_ward_name | text | yes |  |  |
| delivered_at | timestamp with time zone | yes |  |  |
| receipt_due_at | timestamp with time zone | yes |  |  |
| handoff_due_at | timestamp with time zone | yes |  |  |
| refunded_at | timestamp with time zone | yes |  |  |
| platform_fee_bps | integer | * | 0 |  |

- composite constraint orders_uq2: (buyer_id, checkout_key)
- check `orders_source_check`: CHECK ((source = ANY (ARRAY['FIXED_PRICE'::text, 'AUCTION'::text])))
- check `orders_request_hash_check`: CHECK ((request_hash ~ '^[0-9a-f]{64}$'::text))
- check `orders_total_amount_check`: CHECK ((total_amount > 0))
- check `orders_shipping_fee_check`: CHECK ((shipping_fee >= 0))
- check `orders_delivery_country_check`: CHECK ((delivery_country = 'VN'::text))
- check `orders_version_check`: CHECK ((version > 0))
- check `orders_check`: CHECK ((buyer_id <> seller_id))
- check `orders_check1`: CHECK ((((source = 'AUCTION'::text) AND (auction_id IS NOT NULL) AND (checkout_key IS NULL) AND (request_hash IS NULL)) OR ((source = 'FIXED_PRICE'::text) AND (auction_id IS NULL) AND (checkout_key IS NOT NULL) AND (request_hash IS NOT NULL))))
- check `orders_check2`: CHECK ((((status = 'CANCELLED'::text) = (cancelled_at IS NOT NULL)) AND ((status <> 'CANCELLED'::text) OR (cancel_reason IS NOT NULL))))
- check `orders_check3`: CHECK (((status = 'COMPLETED'::text) = (completed_at IS NOT NULL)))
- check `orders_payment_review_status_check`: CHECK ((payment_review_status = ANY (ARRAY['NONE'::text, 'REQUIRED'::text, 'RESOLVED'::text])))
- check `orders_review_shape`: CHECK ((((payment_review_status = 'NONE'::text) AND (payment_review_reason IS NULL) AND (payment_review_opened_at IS NULL) AND (payment_review_resolved_at IS NULL)) OR ((payment_review_status = 'REQUIRED'::text) AND (payment_review_reason IS NOT NULL) AND (payment_review_opened_at IS NOT NULL) AND (payment_review_resolved_at IS NULL)) OR ((payment_review_status = 'RESOLVED'::text) AND (payment_review_reason IS NOT NULL) AND (payment_review_opened_at IS NOT NULL) AND (payment_review_resolved_at IS NOT NULL) AND (payment_review_resolution IS NOT NULL))))
- check `orders_status_check`: CHECK ((status = ANY (ARRAY['AWAITING_PAYMENT'::text, 'PAID'::text, 'PREPARING'::text, 'IN_DELIVERY'::text, 'DELIVERED'::text, 'COMPLETED'::text, 'CANCELLED'::text, 'REFUNDED'::text])))
- check `orders_paid_at_check`: CHECK (((status <> ALL (ARRAY['PAID'::text, 'PREPARING'::text, 'IN_DELIVERY'::text, 'DELIVERED'::text, 'COMPLETED'::text, 'REFUNDED'::text])) OR (paid_at IS NOT NULL)))
- check `orders_unpaid_check`: CHECK (((status <> 'AWAITING_PAYMENT'::text) OR (paid_at IS NULL)))
- check `orders_delivered_check`: CHECK (((status <> 'DELIVERED'::text) OR ((delivered_at IS NOT NULL) AND (receipt_due_at IS NOT NULL))))
- check `orders_refunded_check`: CHECK (((status = 'REFUNDED'::text) = (refunded_at IS NOT NULL)))
- check `orders_platform_fee_bps_check`: CHECK (((platform_fee_bps >= 0) AND (platform_fee_bps <= 3000)))
- trigger `consistency_orders` → `guard_consistency()`
- trigger `freeze_orders` → `freeze_orders()`
- trigger `invoice_after_completion` → `invoice_after_completion()`
- trigger `new_order_action` → `guard_new_action()`
- trigger `retain_orders` → `deny_history_change()`
- trigger `state_orders` → `guard_state_change()`

## `password_reset_tokens`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| user_id | uuid | * |  | FK → users.id |
| token_hash | text | * |  | UNIQUE |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| expires_at | timestamp with time zone | * |  |  |
| used_at | timestamp with time zone | yes |  |  |

- check `password_reset_tokens_token_hash_check`: CHECK ((token_hash ~ '^[0-9a-f]{64}$'::text))
- check `password_reset_tokens_check`: CHECK ((expires_at > created_at))

## `payment_events`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| payment_id | uuid | * |  | FK → payments.id |
| order_id | uuid | * |  | FK → orders.id |
| kind | text | * |  |  |
| provider_transaction_id | text | * |  |  |
| amount | bigint | * |  |  |
| event_at | timestamp with time zone | * |  |  |
| evidence_hash | text | * |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- composite constraint payment_events_uq1: (payment_id, provider_transaction_id)
- check `payment_events_kind_check`: CHECK ((kind = 'EXTRA_CAPTURE'::text))
- check `payment_events_amount_check`: CHECK ((amount > 0))
- check `payment_events_evidence_hash_check`: CHECK ((evidence_hash ~ '^[0-9a-f]{64}$'::text))
- trigger `immutable_payment_events` → `deny_history_change()`

## `payment_review_actions`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| order_id | uuid | * |  | FK → orders.id |
| action | text | * |  |  |
| actor_id | uuid | yes |  | FK → users.id |
| decision | text | yes |  |  |
| note | text | yes |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- check `payment_review_actions_action_check`: CHECK ((action = ANY (ARRAY['OPENED'::text, 'RESOLVED'::text])))
- check `payment_review_actions_check`: CHECK ((((action = 'RESOLVED'::text) AND (actor_id IS NOT NULL) AND (decision IS NOT NULL)) OR (action = 'OPENED'::text)))
- trigger `immutable_payment_review_actions` → `deny_history_change()`

## `payments`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| order_id | uuid | * |  | FK → orders.id |
| attempt_number | integer | * |  |  |
| request_key | text | * |  |  |
| request_hash | text | * |  |  |
| provider_code | text | * |  |  |
| provider_mode | text | * |  |  |
| merchant_reference | text | * |  |  |
| provider_transaction_id | text | yes |  |  |
| requested_amount | bigint | * |  |  |
| confirmed_amount | bigint | yes |  |  |
| status | text | * |  |  |
| initiated_at | timestamp with time zone | * | clock_timestamp() |  |
| dispatched_at | timestamp with time zone | yes |  |  |
| verified_at | timestamp with time zone | yes |  |  |
| last_provider_event_at | timestamp with time zone | yes |  |  |
| reconciliation_due_at | timestamp with time zone | yes |  |  |
| last_reconciled_at | timestamp with time zone | yes |  |  |
| reconciliation_note | text | yes |  |  |
| failure_code | text | yes |  |  |
| lease_owner | text | yes |  |  |
| lease_until | timestamp with time zone | yes |  |  |
| version | integer | * | 1 |  |
| provider_paid_at | timestamp with time zone | yes |  |  |
| ipn_received_at | timestamp with time zone | yes |  |  |
| provider_pay_date_raw | text | yes |  |  |
| paid_on_time | boolean | yes |  |  |

- composite constraint payments_uq1: (order_id, attempt_number)
- composite constraint payments_uq2: (order_id, request_key)
- composite constraint payments_uq3: (provider_code, provider_mode, merchant_reference)
- composite constraint payments_uq4: (provider_code, provider_mode, provider_transaction_id)
- check `payments_attempt_number_check`: CHECK ((attempt_number > 0))
- check `payments_request_hash_check`: CHECK ((request_hash ~ '^[0-9a-f]{64}$'::text))
- check `payments_requested_amount_check`: CHECK ((requested_amount > 0))
- check `payments_confirmed_amount_check`: CHECK ((confirmed_amount > 0))
- check `payments_status_check`: CHECK ((status = ANY (ARRAY['INITIATED'::text, 'PENDING'::text, 'UNKNOWN'::text, 'SUCCEEDED'::text, 'FAILED'::text])))
- check `payments_version_check`: CHECK ((version > 0))
- check `payments_check`: CHECK (((lease_owner IS NULL) = (lease_until IS NULL)))
- check `payments_check1`: CHECK (((status <> 'SUCCEEDED'::text) OR ((provider_transaction_id IS NOT NULL) AND (confirmed_amount IS NOT NULL) AND (verified_at IS NOT NULL))))
- check `payments_provider_code_values`: CHECK ((provider_code = ANY (ARRAY['VNPAY'::text, 'NEXUS_PAYMENT_SIMULATOR'::text, 'NEXUS_WALLET'::text])))
- check `payments_provider_mode_values`: CHECK ((provider_mode = ANY (ARRAY['SANDBOX'::text, 'SIMULATED'::text, 'WALLET'::text])))
- check `payments_wallet_provider`: CHECK (((provider_mode = 'WALLET'::text) = (provider_code = 'NEXUS_WALLET'::text)))
- check `payments_paid_time_shape`: CHECK (((provider_paid_at IS NULL) OR ((status = 'SUCCEEDED'::text) AND (ipn_received_at IS NOT NULL) AND (paid_on_time IS NOT NULL))))
- trigger `consistency_payments` → `guard_consistency()`
- trigger `freeze_payments` → `freeze_payments()`
- trigger `retain_payments` → `deny_history_change()`
- trigger `state_payments` → `guard_state_change()`

## `permissions`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| code | character varying(100) | * |  | UNIQUE |
| description | text | * |  |  |
| is_active | boolean | * | true |  |
| seller_gated | boolean | * | false |  |

- check `permissions_code_check`: CHECK (((code)::text ~ '^[A-Z][A-Z0-9_.]*$'::text))
- trigger `admin_after_permissions` → `guard_last_admin()`
- trigger `freeze_permission_code` → `freeze_catalog_code()`

## `products`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| seller_id | uuid | * |  | FK → users.id |
| category_id | uuid | * |  | FK → categories.id |
| sku_code | text | * |  | UNIQUE |
| title | text | * |  |  |
| description | text | * |  |  |
| condition | text | * |  |  |
| price_amount | bigint | * |  |  |
| main_image_ref | text | * |  |  |
| fixed_sale_enabled | boolean | * |  |  |
| auction_enabled | boolean | * |  |  |
| on_hand_quantity | integer | * | 0 |  |
| reserved_quantity | integer | * | 0 |  |
| status | text | * |  |  |
| version | integer | * | 1 |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| updated_at | timestamp with time zone | * | clock_timestamp() |  |
| moderation_status | text | * | 'DRAFT'::text |  |
| moderation_reason | text | yes |  |  |
| submitted_at | timestamp with time zone | yes |  |  |
| moderated_by | uuid | yes |  | FK → users.id |
| moderated_at | timestamp with time zone | yes |  |  |
| creation_key | text | yes |  |  |
| creation_hash | text | yes |  |  |

- composite constraint products_uq1: (seller_id, sku_code)
- partial unique index `products_creation_key` (seller_id, creation_key) WHERE (creation_key IS NOT NULL)
- partial unique index `products_sku_generated_unique` (sku_code) WHERE (sku_code ~ '^[0-9]{9}$'::text)
- check `products_condition_check`: CHECK ((condition = ANY (ARRAY['NEW'::text, 'USED'::text])))
- check `products_price_amount_check`: CHECK ((price_amount > 0))
- check `products_on_hand_quantity_check`: CHECK ((on_hand_quantity >= 0))
- check `products_reserved_quantity_check`: CHECK ((reserved_quantity >= 0))
- check `products_status_check`: CHECK ((status = ANY (ARRAY['DRAFT'::text, 'ACTIVE'::text, 'INACTIVE'::text, 'ARCHIVED'::text])))
- check `products_version_check`: CHECK ((version > 0))
- check `products_check`: CHECK ((reserved_quantity <= on_hand_quantity))
- check `products_moderation_status_check`: CHECK ((moderation_status = ANY (ARRAY['DRAFT'::text, 'PENDING'::text, 'APPROVED'::text, 'REJECTED'::text])))
- check `products_moderation_shape`: CHECK (((moderation_status = 'DRAFT'::text) OR ((moderation_status = 'PENDING'::text) AND (submitted_at IS NOT NULL)) OR ((moderation_status = 'REJECTED'::text) AND (moderation_reason IS NOT NULL) AND (moderated_at IS NOT NULL)) OR ((moderation_status = 'APPROVED'::text) AND (moderated_at IS NOT NULL))))
- check `products_creation_pair`: CHECK (((creation_key IS NULL) = (creation_hash IS NULL)))
- trigger `consistency_products` → `guard_consistency()`
- trigger `freeze_products` → `freeze_products()`
- trigger `new_product_action` → `guard_new_action()`
- trigger `retain_products` → `deny_history_change()`

## `provider_references`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| reference | text | * |  | PK |
| flow | text | * |  |  |
| subject_id | uuid | * |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- check `provider_references_flow_values`: CHECK ((flow = ANY (ARRAY['ORDER_PAYMENT'::text, 'WALLET_TOPUP'::text])))
- trigger `immutable_provider_references` → `deny_history_change()`

## `provider_transactions`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| provider_code | text | * |  | PK |
| provider_mode | text | * |  | PK |
| transaction_id | text | * |  | PK |
| flow | text | * |  |  |
| subject_id | uuid | * |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- check `provider_transactions_flow_values`: CHECK ((flow = ANY (ARRAY['ORDER_PAYMENT'::text, 'WALLET_TOPUP'::text])))
- trigger `immutable_provider_transactions` → `deny_history_change()`

## `refunds`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| order_id | uuid | * |  | FK → orders.id |
| payment_id | uuid | * |  | FK → payments.id |
| payment_event_id | uuid | yes |  | FK → payment_events.id |
| amount | bigint | * |  |  |
| reason_code | text | * |  |  |
| case_id | uuid | yes |  | FK → order_cases.id |
| status | text | * |  |  |
| request_key | text | * |  | UNIQUE |
| provider_code | text | yes |  |  |
| provider_mode | text | yes |  |  |
| merchant_reference | text | yes |  |  |
| provider_transaction_id | text | yes |  |  |
| requested_by | uuid | yes |  | FK → users.id |
| approved_by | uuid | yes |  | FK → users.id |
| note | text | yes |  |  |
| failure_note | text | yes |  |  |
| requested_at | timestamp with time zone | * | clock_timestamp() |  |
| processed_at | timestamp with time zone | yes |  |  |
| last_reconciled_at | timestamp with time zone | yes |  |  |
| version | integer | * | 1 |  |

- composite constraint refunds_uq2: (provider_code, provider_mode, merchant_reference)
- check `refunds_version_check`: CHECK ((version > 0))
- check `refunds_amount_check`: CHECK ((amount > 0))
- check `refunds_reason_code_check`: CHECK ((reason_code = ANY (ARRAY['EXTRA_CAPTURE'::text, 'LATE_CAPTURE'::text, 'ORDER_CANCELLED'::text, 'COMPLAINT'::text, 'DELIVERY_FAILED'::text, 'SELLER_UNAVAILABLE'::text])))
- check `refunds_status_check`: CHECK ((status = ANY (ARRAY['REQUESTED'::text, 'PROCESSING'::text, 'SUCCEEDED'::text, 'FAILED'::text, 'UNKNOWN'::text])))
- check `refunds_check`: CHECK (((status <> 'SUCCEEDED'::text) OR ((provider_transaction_id IS NOT NULL) AND (processed_at IS NOT NULL))))
- check `refunds_provider_mode_values`: CHECK ((provider_mode = ANY (ARRAY['SANDBOX'::text, 'SIMULATED'::text, 'WALLET'::text])))
- check `refunds_wallet_provider`: CHECK (((provider_mode IS DISTINCT FROM 'WALLET'::text) OR (provider_code = 'NEXUS_WALLET'::text)))
- trigger `retain_refunds` → `deny_history_change()`
- trigger `state_refunds` → `guard_refund_state()`
- trigger `total_refunds` → `guard_refund_total()`

## `reputation_ledger`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| seq | bigint | * |  | UNIQUE |
| id | uuid | * | gen_random_uuid() | PK |
| user_id | uuid | * |  | FK → users.id |
| entry_type | text | * |  |  |
| order_id | uuid | * |  | FK → orders.id |
| reverses_entry_id | uuid | yes |  | FK → reputation_ledger.id |
| points | integer | * |  |  |
| score_before | integer | * |  |  |
| score_after | integer | * |  |  |
| reason | text | * |  |  |
| actor_id | uuid | yes |  | FK → users.id |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- partial unique index `reputation_one_penalty_per_order` (order_id) WHERE (entry_type = 'NO_PAYMENT_PENALTY'::text)
- partial unique index `reputation_one_reversal_per_penalty` (reverses_entry_id) WHERE (entry_type = 'PENALTY_REVERSAL'::text)
- check `reputation_ledger_type`: CHECK ((entry_type = ANY (ARRAY['NO_PAYMENT_PENALTY'::text, 'PENALTY_REVERSAL'::text])))
- check `reputation_ledger_range`: CHECK ((((score_before >= 0) AND (score_before <= 100)) AND ((score_after >= 0) AND (score_after <= 100)) AND (score_after = (score_before + points))))
- check `reputation_ledger_shape`: CHECK ((((entry_type = 'NO_PAYMENT_PENALTY'::text) AND (points <= 0) AND (reverses_entry_id IS NULL) AND (actor_id IS NULL)) OR ((entry_type = 'PENALTY_REVERSAL'::text) AND (points >= 0) AND (reverses_entry_id IS NOT NULL) AND (actor_id IS NOT NULL))))
- check `reputation_ledger_reason`: CHECK ((length(btrim(reason)) >= 5))
- trigger `consistency_reputation_ledger` → `guard_reputation_consistency()`
- trigger `immutable_reputation_ledger` → `deny_history_change()`
- trigger `reputation_entry_guard` → `guard_reputation_entry()`

## `role_permissions`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| role_id | uuid | * |  | PK, FK → roles.id |
| permission_id | uuid | * |  | PK, FK → permissions.id |

- trigger `admin_after_grants` → `guard_last_admin()`

## `roles`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| code | character varying(50) | * |  | UNIQUE |
| name | character varying(100) | * |  |  |
| description | text | yes |  |  |
| is_active | boolean | * | true |  |

- check `roles_code_check`: CHECK (((code)::text ~ '^[A-Z][A-Z0-9_]*$'::text))
- trigger `admin_after_roles` → `guard_last_admin()`
- trigger `freeze_role_code` → `freeze_catalog_code()`

## `seller_applications`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| user_id | uuid | * |  | FK → users.id |
| status | text | * |  |  |
| applicant_type | text | * |  |  |
| shop_name | text | * |  |  |
| legal_name | text | yes |  |  |
| tax_code | text | yes |  |  |
| identity_number | text | yes |  |  |
| contact_name | text | * |  |  |
| contact_phone | text | * |  |  |
| pickup_address | text | * |  |  |
| payout_bank | text | * |  |  |
| payout_account_name | text | * |  |  |
| payout_account_number | text | * |  |  |
| note | text | yes |  |  |
| request_hash | text | * |  |  |
| submitted_at | timestamp with time zone | * | clock_timestamp() |  |
| decided_at | timestamp with time zone | yes |  |  |
| decided_by | uuid | yes |  | FK → users.id |
| decision_reason | text | yes |  |  |
| version | integer | * | 1 |  |

- partial unique index `seller_applications_one_approved` (user_id) WHERE (status = 'APPROVED'::text)
- partial unique index `seller_applications_one_pending` (user_id) WHERE (status = 'SUBMITTED'::text)
- check `seller_applications_status_check`: CHECK ((status = ANY (ARRAY['SUBMITTED'::text, 'APPROVED'::text, 'REJECTED'::text])))
- check `seller_applications_applicant_type_check`: CHECK ((applicant_type = ANY (ARRAY['INDIVIDUAL'::text, 'HOUSEHOLD'::text, 'BUSINESS'::text])))
- check `seller_applications_request_hash_check`: CHECK ((request_hash ~ '^[0-9a-f]{64}$'::text))
- check `seller_applications_version_check`: CHECK ((version > 0))
- check `seller_applications_check`: CHECK (((length(btrim(shop_name)) > 1) AND (length(btrim(contact_name)) > 1) AND (length(btrim(pickup_address)) > 9)))
- check `seller_applications_check1`: CHECK ((((applicant_type = 'INDIVIDUAL'::text) AND (identity_number IS NOT NULL)) OR ((applicant_type = ANY (ARRAY['HOUSEHOLD'::text, 'BUSINESS'::text])) AND (tax_code IS NOT NULL) AND (legal_name IS NOT NULL))))
- check `seller_applications_check2`: CHECK ((((status = 'SUBMITTED'::text) AND (decided_at IS NULL) AND (decided_by IS NULL)) OR ((status = ANY (ARRAY['APPROVED'::text, 'REJECTED'::text])) AND (decided_at IS NOT NULL) AND (decided_by IS NOT NULL))))
- check `seller_applications_check3`: CHECK (((status <> 'REJECTED'::text) OR (decision_reason IS NOT NULL)))
- trigger `retain_seller_applications` → `deny_history_change()`
- trigger `state_seller_applications` → `guard_seller_application()`

## `seller_event_slots`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| event_id | uuid | * |  | PK, FK → auction_events.id |
| seller_id | uuid | * |  | PK, FK → users.id |
| used | integer | * |  |  |

- check `seller_event_slots_range`: CHECK (((used >= 0) AND (used <= 3)))
- trigger `retain_seller_event_slots` → `deny_history_change()`
- trigger `slots_only_grow` → `guard_slot_release()`

## `seller_fund_ledger`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| seq | bigint | * |  | UNIQUE |
| id | uuid | * | gen_random_uuid() | PK |
| seller_id | uuid | * |  | FK → users.id |
| entry_type | text | * |  |  |
| amount | bigint | * |  |  |
| order_id | uuid | yes |  | FK → orders.id |
| withdrawal_id | uuid | yes |  | FK → seller_withdrawals.id |
| reference | text | * |  | UNIQUE |
| available_after | bigint | * |  |  |
| withdrawing_after | bigint | * |  |  |
| withdrawn_after | bigint | * |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- partial unique index `seller_fund_ledger_one_release_per_order` (order_id) WHERE (entry_type = 'ORDER_RELEASE'::text)
- check `seller_fund_ledger_amount`: CHECK ((amount > 0))
- check `seller_fund_ledger_type`: CHECK ((entry_type = ANY (ARRAY['ORDER_RELEASE'::text, 'WITHDRAW_HOLD'::text, 'WITHDRAW_SETTLE'::text, 'WITHDRAW_RELEASE'::text])))
- check `seller_fund_ledger_balances`: CHECK (((available_after >= 0) AND (withdrawing_after >= 0) AND (withdrawn_after >= 0)))
- check `seller_fund_ledger_subject`: CHECK ((((entry_type = 'ORDER_RELEASE'::text) AND (order_id IS NOT NULL) AND (withdrawal_id IS NULL)) OR ((entry_type <> 'ORDER_RELEASE'::text) AND (withdrawal_id IS NOT NULL))))
- trigger `consistency_seller_fund_ledger` → `guard_seller_funds_consistency()`
- trigger `immutable_seller_fund_ledger` → `deny_history_change()`
- trigger `seller_release_guard` → `guard_seller_release()`
- trigger `withdrawal_ledger_guard` → `guard_withdrawal_ledger()`

## `seller_funds`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| seller_id | uuid | * |  | PK, FK → users.id |
| available | bigint | * | 0 |  |
| withdrawing | bigint | * | 0 |  |
| withdrawn | bigint | * | 0 |  |
| version | integer | * | 1 |  |
| updated_at | timestamp with time zone | * | clock_timestamp() |  |

- check `seller_funds_nonnegative`: CHECK (((available >= 0) AND (withdrawing >= 0) AND (withdrawn >= 0)))
- trigger `consistency_seller_funds` → `guard_seller_funds_consistency()`

## `seller_payables`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| order_id | uuid | * |  | FK → orders.id, UNIQUE |
| seller_id | uuid | * |  | FK → users.id |
| goods_amount | bigint | * |  |  |
| shipping_fee | bigint | * |  |  |
| fee_bps | integer | * |  |  |
| platform_fee | bigint | * |  |  |
| net_amount | bigint | * |  |  |
| status | text | * |  |  |
| eligible_at | timestamp with time zone | * | clock_timestamp() |  |
| payout_reference | text | yes |  |  |
| paid_out_at | timestamp with time zone | yes |  |  |
| paid_out_by | uuid | yes |  | FK → users.id |
| version | integer | * | 1 |  |
| refund_amount | bigint | * | 0 |  |
| released_amount | bigint | yes |  |  |
| released_at | timestamp with time zone | yes |  |  |

- check `seller_payables_goods_amount_check`: CHECK ((goods_amount > 0))
- check `seller_payables_shipping_fee_check`: CHECK ((shipping_fee >= 0))
- check `seller_payables_fee_bps_check`: CHECK (((fee_bps >= 0) AND (fee_bps <= 3000)))
- check `seller_payables_platform_fee_check`: CHECK ((platform_fee >= 0))
- check `seller_payables_net_amount_check`: CHECK ((net_amount > 0))
- check `seller_payables_status_check`: CHECK ((status = ANY (ARRAY['PENDING'::text, 'PAID_OUT'::text])))
- check `seller_payables_version_check`: CHECK ((version > 0))
- check `seller_payables_check`: CHECK ((net_amount = (goods_amount - platform_fee)))
- check `seller_payables_check1`: CHECK (((status = 'PAID_OUT'::text) = ((payout_reference IS NOT NULL) AND (paid_out_at IS NOT NULL) AND (paid_out_by IS NOT NULL))))
- check `seller_payables_refund_check`: CHECK (((refund_amount >= 0) AND (refund_amount <= goods_amount)))
- check `seller_payables_release_check`: CHECK ((((released_at IS NULL) = (released_amount IS NULL)) AND ((released_amount IS NULL) OR (released_amount = GREATEST((net_amount - refund_amount), (0)::bigint)))))
- trigger `retain_seller_payables` → `deny_history_change()`
- trigger `state_seller_payables` → `guard_payable()`

## `seller_withdrawals`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| seller_id | uuid | * |  | FK → users.id |
| amount | bigint | * |  |  |
| request_key | text | * |  |  |
| request_hash | text | * |  |  |
| status | text | * |  |  |
| provider | text | * | 'PAYOUT_SIMULATOR'::text |  |
| provider_reference | text | yes |  |  |
| demo | boolean | * | true |  |
| failure_reason | text | yes |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| submitted_at | timestamp with time zone | yes |  |  |
| completed_at | timestamp with time zone | yes |  |  |
| version | integer | * | 1 |  |

- composite constraint seller_withdrawals_key_uq: (seller_id, request_key)
- check `seller_withdrawals_amount`: CHECK ((amount > 0))
- check `seller_withdrawals_status`: CHECK ((status = ANY (ARRAY['PROCESSING'::text, 'SUCCEEDED'::text, 'FAILED'::text, 'UNKNOWN'::text])))
- check `seller_withdrawals_provider`: CHECK (((provider = 'PAYOUT_SIMULATOR'::text) AND demo))
- check `seller_withdrawals_final`: CHECK (((status = ANY (ARRAY['SUCCEEDED'::text, 'FAILED'::text])) = (completed_at IS NOT NULL)))
- trigger `retain_seller_withdrawals` → `deny_history_change()`
- trigger `withdrawal_state_guard` → `guard_withdrawal_change()`

## `shipments`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| order_id | uuid | * |  | FK → orders.id, UNIQUE |
| carrier_code | text | * |  |  |
| provider_mode | text | * |  |  |
| request_reference | text | * |  |  |
| request_hash | text | * |  |  |
| tracking_code | text | yes |  |  |
| request_status | text | * |  |  |
| delivery_status | text | * |  |  |
| carrier_event_at | timestamp with time zone | yes |  |  |
| last_synced_at | timestamp with time zone | yes |  |  |
| handed_over_at | timestamp with time zone | yes |  |  |
| delivered_at | timestamp with time zone | yes |  |  |
| version | integer | * | 1 |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| updated_at | timestamp with time zone | * | clock_timestamp() |  |

- composite constraint shipments_uq2: (provider_mode, carrier_code, request_reference)
- composite constraint shipments_uq3: (provider_mode, carrier_code, tracking_code)
- check `shipments_provider_mode_check`: CHECK ((provider_mode = ANY (ARRAY['SIMULATED'::text, 'SANDBOX'::text, 'LIVE'::text])))
- check `shipments_request_hash_check`: CHECK ((request_hash ~ '^[0-9a-f]{64}$'::text))
- check `shipments_request_status_check`: CHECK ((request_status = ANY (ARRAY['INITIATED'::text, 'SUCCEEDED'::text, 'FAILED'::text, 'UNKNOWN'::text])))
- check `shipments_delivery_status_check`: CHECK ((delivery_status = ANY (ARRAY['AWAITING_HANDOFF'::text, 'HANDED_OVER'::text, 'IN_TRANSIT'::text, 'DELIVERED'::text, 'DELIVERY_FAILED'::text])))
- check `shipments_version_check`: CHECK ((version > 0))
- check `shipments_check`: CHECK (((carrier_code = 'NEXUS_CARRIER_SIMULATOR'::text) = (provider_mode = 'SIMULATED'::text)))
- check `shipments_check1`: CHECK (((request_status <> 'SUCCEEDED'::text) OR (tracking_code IS NOT NULL)))
- check `shipments_check2`: CHECK (((delivery_status = 'AWAITING_HANDOFF'::text) OR ((handed_over_at IS NOT NULL) AND (request_status = 'SUCCEEDED'::text))))
- check `shipments_check3`: CHECK (((delivery_status = 'DELIVERED'::text) = (delivered_at IS NOT NULL)))
- trigger `consistency_shipments` → `guard_consistency()`
- trigger `freeze_shipments` → `freeze_shipments()`
- trigger `retain_shipments` → `deny_history_change()`
- trigger `state_shipments` → `guard_state_change()`

## `user_addresses`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| user_id | uuid | * |  | FK → users.id |
| label | character varying(100) | * |  |  |
| contact_name | character varying(150) | * |  |  |
| contact_phone | character varying(30) | * |  |  |
| address_line | text | * |  |  |
| is_default | boolean | * | false |  |
| is_active | boolean | * | true |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| updated_at | timestamp with time zone | * | clock_timestamp() |  |

- composite constraint user_addresses_uq1: (id, user_id)
- partial unique index `user_addresses_one_default` (user_id) WHERE (is_default AND is_active)
- check `user_addresses_check`: CHECK (((NOT is_default) OR is_active))
- check `user_addresses_check1`: CHECK (((length(btrim((label)::text)) > 0) AND (length(btrim((contact_name)::text)) > 0) AND (length(btrim((contact_phone)::text)) > 0) AND (length(btrim(address_line)) > 0)))
- trigger `freeze_address_owner` → `freeze_address_owner()`
- trigger `retain_user_addresses` → `deny_history_change()`

## `users`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| email | text | * |  | UNIQUE |
| full_name | text | * |  |  |
| phone | text | * |  |  |
| delivery_address | text | yes |  |  |
| password_hash | text | * |  |  |
| status | text | * |  |  |
| version | integer | * | 1 |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| updated_at | timestamp with time zone | * | clock_timestamp() |  |
| role_id | uuid | * |  | FK → roles.id |
| seller_approved_at | timestamp with time zone | yes |  |  |

- check `users_status_check`: CHECK ((status = ANY (ARRAY['ACTIVE'::text, 'DISABLED'::text, 'DELETED'::text])))
- check `users_version_check`: CHECK ((version > 0))
- check `users_email_check`: CHECK (((email = lower(btrim(email))) AND (POSITION(('@'::text) IN (email)) > 1)))
- trigger `admin_after_users` → `guard_last_admin()`
- trigger `consistency_users` → `guard_consistency()`
- trigger `retain_users` → `deny_history_change()`

## `wallet_ledger`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| seq | bigint | * |  | UNIQUE |
| wallet_id | uuid | * |  | FK → wallets.id |
| entry_type | text | * |  |  |
| source | text | * |  |  |
| amount | bigint | * |  |  |
| balance_after | bigint | * |  |  |
| operation_key | text | * |  | UNIQUE |
| topup_id | uuid | yes |  | FK → wallet_topups.id |
| payment_id | uuid | yes |  | FK → payments.id |
| refund_id | uuid | yes |  | FK → refunds.id |
| reference | text | * |  |  |
| actor_id | uuid | yes |  | FK → users.id |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- partial unique index `wallet_ledger_one_payment` (payment_id) WHERE (payment_id IS NOT NULL)
- partial unique index `wallet_ledger_one_refund` (refund_id) WHERE (refund_id IS NOT NULL)
- partial unique index `wallet_ledger_one_topup` (topup_id) WHERE (topup_id IS NOT NULL)
- check `wallet_ledger_entry_values`: CHECK ((entry_type = ANY (ARRAY['CREDIT'::text, 'DEBIT'::text])))
- check `wallet_ledger_amount_check`: CHECK (((amount > 0) AND (balance_after >= 0)))
- check `wallet_ledger_source_check`: CHECK ((((source = 'TOPUP'::text) AND (entry_type = 'CREDIT'::text) AND (topup_id IS NOT NULL) AND (payment_id IS NULL) AND (refund_id IS NULL)) OR ((source = 'ORDER_PAYMENT'::text) AND (entry_type = 'DEBIT'::text) AND (payment_id IS NOT NULL) AND (topup_id IS NULL) AND (refund_id IS NULL)) OR ((source = 'REFUND'::text) AND (entry_type = 'CREDIT'::text) AND (refund_id IS NOT NULL) AND (topup_id IS NULL) AND (payment_id IS NULL))))
- trigger `immutable_wallet_ledger` → `deny_history_change()`
- trigger `wallet_ledger_consistency` → `guard_wallet_consistency()`

## `wallet_topups`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| wallet_id | uuid | * |  | FK → wallets.id |
| user_id | uuid | * |  | FK → users.id |
| request_key | text | * |  |  |
| request_hash | text | * |  |  |
| amount | bigint | * |  |  |
| provider_code | text | * |  |  |
| provider_mode | text | * |  |  |
| merchant_reference | text | * |  |  |
| provider_transaction_id | text | yes |  |  |
| confirmed_amount | bigint | yes |  |  |
| status | text | * |  |  |
| initiated_at | timestamp with time zone | * | clock_timestamp() |  |
| dispatched_at | timestamp with time zone | yes |  |  |
| verified_at | timestamp with time zone | yes |  |  |
| last_provider_event_at | timestamp with time zone | yes |  |  |
| reconciliation_due_at | timestamp with time zone | yes |  |  |
| last_reconciled_at | timestamp with time zone | yes |  |  |
| reconciliation_note | text | yes |  |  |
| failure_code | text | yes |  |  |
| version | integer | * | 1 |  |

- composite constraint wallet_topups_key_uq: (wallet_id, request_key)
- composite constraint wallet_topups_reference_uq: (provider_code, provider_mode, merchant_reference)
- composite constraint wallet_topups_transaction_uq: (provider_code, provider_mode, provider_transaction_id)
- check `wallet_topups_hash_check`: CHECK ((request_hash ~ '^[0-9a-f]{64}$'::text))
- check `wallet_topups_amount_check`: CHECK ((amount > 0))
- check `wallet_topups_confirmed_check`: CHECK (((confirmed_amount IS NULL) OR (confirmed_amount > 0)))
- check `wallet_topups_provider_check`: CHECK ((((provider_code = 'VNPAY'::text) AND (provider_mode = 'SANDBOX'::text)) OR ((provider_code = 'NEXUS_PAYMENT_SIMULATOR'::text) AND (provider_mode = 'SIMULATED'::text))))
- check `wallet_topups_status_values`: CHECK ((status = ANY (ARRAY['PENDING'::text, 'UNKNOWN'::text, 'SUCCEEDED'::text, 'FAILED'::text])))
- check `wallet_topups_success_check`: CHECK (((status = 'SUCCEEDED'::text) = ((confirmed_amount IS NOT NULL) AND (verified_at IS NOT NULL) AND (provider_transaction_id IS NOT NULL))))
- check `wallet_topups_version_check`: CHECK ((version > 0))
- trigger `retain_wallet_topups` → `deny_history_change()`
- trigger `state_wallet_topups` → `guard_wallet_topup()`

## `wallets`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| user_id | uuid | * |  | FK → users.id, UNIQUE |
| currency | text | * | 'VND'::text |  |
| balance | bigint | * | 0 |  |
| version | integer | * | 1 |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| updated_at | timestamp with time zone | * | clock_timestamp() |  |

- check `wallets_currency_check`: CHECK ((currency = 'VND'::text))
- check `wallets_balance_check`: CHECK ((balance >= 0))
- check `wallets_version_check`: CHECK ((version > 0))
- trigger `freeze_wallets` → `guard_wallet_identity()`
- trigger `retain_wallets` → `deny_history_change()`
- trigger `wallet_consistency` → `guard_wallet_consistency()`

## Functions defined by the application schema

`apply_inventory_movement`, `apply_shipment_event`, `assert_auction`, `assert_order`, `assert_product`, `assert_reputation`, `assert_seller_funds`, `assert_wallet`, `deny_history_change`, `freeze_address_owner`, `freeze_auth_sessions`, `freeze_catalog_code`, `freeze_delivery_address_owner`, `freeze_inventory_reservations`, `freeze_orders`, `freeze_payments`, `freeze_products`, `freeze_shipments`, `guard_case_state`, `guard_consistency`, `guard_invoice`, `guard_last_admin`, `guard_new_action`, `guard_notification`, `guard_payable`, `guard_refund_state`, `guard_refund_total`, `guard_reputation_consistency`, `guard_reputation_entry`, `guard_seller_application`, `guard_seller_funds_consistency`, `guard_seller_release`, `guard_slot_release`, `guard_state_change`, `guard_suspension_change`, `guard_wallet_consistency`, `guard_wallet_identity`, `guard_wallet_topup`, `guard_withdrawal_change`, `guard_withdrawal_ledger`, `invoice_after_completion`, `issue_invoice`, `place_bid`, `user_has_permission`
