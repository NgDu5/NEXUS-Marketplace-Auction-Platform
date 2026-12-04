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
| listed | boolean | * | true |  |

- composite constraint admin_wards_uq1: (code, province_code)

## `announcements`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| kind | text | * |  |  |
| message | text | * |  |  |
| entity_id | uuid | yes |  |  |
| created_by | uuid | yes |  | FK → users.id |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| expires_at | timestamp with time zone | * |  |  |

- check `announcements_kind_check`: CHECK ((kind = 'AUCTION_EVENT_MOVED'::text))
- check `announcements_message_check`: CHECK (((char_length(btrim(message)) >= 5) AND (char_length(btrim(message)) <= 400)))
- check `announcements_window`: CHECK ((expires_at > created_at))

## `assistant_actions`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| user_id | uuid | * |  | FK → users.id |
| kind | text | * |  |  |
| params | jsonb | * |  |  |
| summary | text | * |  |  |
| state | text | * | 'PROPOSED'::text |  |
| result | text | yes |  |  |
| result_link | text | yes |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| expires_at | timestamp with time zone | * |  |  |
| decided_at | timestamp with time zone | yes |  |  |

- check `assistant_actions_kind_check`: CHECK ((kind = ANY (ARRAY['CANCEL_REQUEST'::text, 'COMPLAINT'::text, 'STAFF_MESSAGE'::text, 'ADD_TO_CART'::text, 'FOLLOW_AUCTION'::text])))
- check `assistant_actions_summary_check`: CHECK (((char_length(btrim(summary)) >= 3) AND (char_length(btrim(summary)) <= 300)))
- check `assistant_actions_state_check`: CHECK ((state = ANY (ARRAY['PROPOSED'::text, 'EXECUTED'::text, 'DISMISSED'::text, 'EXPIRED'::text, 'FAILED'::text])))
- check `assistant_actions_window`: CHECK ((expires_at > created_at))
- check `assistant_actions_decided`: CHECK (((state = 'PROPOSED'::text) = (decided_at IS NULL)))
- trigger `guard_assistant_action` → `guard_assistant_action()`

## `assistant_turns`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| user_id | uuid | * |  | FK → users.id |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| outcome | text | * |  |  |
| rounds | integer | * | 0 |  |
| tools | text[] | * | '{}'::text[] |  |
| proposed | integer | * | 0 |  |
| millis | integer | * | 0 |  |

- check `assistant_turns_outcome_check`: CHECK ((outcome = ANY (ARRAY['ANSWERED'::text, 'UNAVAILABLE'::text, 'LIMIT'::text, 'FAILED'::text])))
- check `assistant_turns_rounds_check`: CHECK (((rounds >= 0) AND (rounds <= 10)))
- check `assistant_turns_proposed_check`: CHECK ((proposed >= 0))
- check `assistant_turns_millis_check`: CHECK ((millis >= 0))

## `auction_dossier_snapshots`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| auction_id | uuid | * |  | PK, FK → auctions.id |
| dossier | jsonb | * |  |  |

- trigger `freeze_auction_dossier` → `deny_history_change()`

## `auction_event_changes`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| event_id | uuid | * |  | FK → auction_events.id |
| old_starts_at | timestamp with time zone | * |  |  |
| old_base_ends_at | timestamp with time zone | * |  |  |
| new_starts_at | timestamp with time zone | * |  |  |
| new_base_ends_at | timestamp with time zone | * |  |  |
| reason | text | * |  |  |
| changed_by | uuid | * |  | FK → users.id |
| lots_moved | integer | * | 0 |  |
| changed_at | timestamp with time zone | * | clock_timestamp() |  |

- check `auction_event_changes_lots`: CHECK ((lots_moved >= 0))
- check `auction_event_changes_reason`: CHECK (((length(btrim(reason)) >= 5) AND (length(btrim(reason)) <= 300)))
- check `auction_event_changes_window`: CHECK (((new_base_ends_at > new_starts_at) AND (old_base_ends_at > old_starts_at)))
- trigger `immutable_auction_event_changes` → `deny_history_change()`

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
- trigger `guard_auction_events` → `guard_auction_event_change()`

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

## `auction_watch`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| buyer_id | uuid | * |  | PK, FK → users.id |
| auction_id | uuid | * |  | PK, FK → auctions.id |
| remind | boolean | * | false |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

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
| reserve_price | bigint | yes |  |  |
| buy_now_price | bigint | yes |  |  |
| estimated_value | bigint | yes |  |  |
| bought_now | boolean | * | false |  |
| auto_relist_remaining | integer | * | 0 |  |
| relist_of | uuid | yes |  | FK → auctions.id |
| relist_count | integer | * | 0 |  |

- composite constraint auctions_uq1: (product_id, creation_key)
- partial unique index `auctions_one_open_product` (product_id) WHERE (status = ANY (ARRAY['SCHEDULED'::text, 'ACTIVE'::text]))
- partial unique index `auctions_one_relist_per_lot` (relist_of) WHERE ((relist_of IS NOT NULL) AND (status <> 'CANCELLED'::text))
- check `auctions_request_hash_check`: CHECK ((request_hash ~ '^[0-9a-f]{64}$'::text))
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
- check `auctions_reserve_check`: CHECK (((reserve_price IS NULL) OR (reserve_price >= starting_price)))
- check `auctions_buy_now_check`: CHECK (((buy_now_price IS NULL) OR ((buy_now_price > starting_price) AND ((reserve_price IS NULL) OR (buy_now_price >= reserve_price)))))
- check `auctions_relist_check`: CHECK (((auto_relist_remaining >= 0) AND (relist_count >= 0) AND (relist_count <= 20)))
- check `auctions_status_check`: CHECK ((status = ANY (ARRAY['DRAFT'::text, 'SCHEDULED'::text, 'ACTIVE'::text, 'WON'::text, 'NO_BIDS'::text, 'RESERVE_NOT_MET'::text, 'CANCELLED'::text, 'PAYMENT_EXPIRED'::text])))
- trigger `capture_auction_dossier` → `capture_auction_dossier()`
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

## `auth_otp_challenges`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * |  | PK |
| purpose | text | * |  |  |
| email | text | * |  |  |
| user_id | uuid | yes |  | FK → users.id |
| code_hash | text | * |  |  |
| payload | text | yes |  |  |
| attempts | integer | * | 0 |  |
| max_attempts | integer | * |  |  |
| resend_count | integer | * | 0 |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| last_sent_at | timestamp with time zone | * | clock_timestamp() |  |
| expires_at | timestamp with time zone | * |  |  |
| consumed_at | timestamp with time zone | yes |  |  |

- check `auth_otp_challenges_purpose_check`: CHECK ((purpose = ANY (ARRAY['REGISTER'::text, 'LOGIN'::text, 'RESET'::text])))
- check `auth_otp_challenges_email_check`: CHECK ((email = lower(btrim(email))))
- check `auth_otp_challenges_code_hash_check`: CHECK ((code_hash ~ '^[0-9a-f]{64}$'::text))
- check `auth_otp_challenges_attempts_check`: CHECK ((attempts >= 0))
- check `auth_otp_challenges_max_attempts_check`: CHECK (((max_attempts >= 1) AND (max_attempts <= 20)))
- check `auth_otp_challenges_resend_count_check`: CHECK ((resend_count >= 0))
- check `auth_otp_challenges_check`: CHECK ((expires_at > created_at))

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
| access_token_hash | text | yes |  |  |
| access_expires_at | timestamp with time zone | yes |  |  |
| previous_refresh_hash | text | yes |  |  |
| rotated_at | timestamp with time zone | yes |  |  |
| refresh_count | integer | * | 0 |  |

- partial unique index `auth_sessions_access_token_uq` (access_token_hash) WHERE (access_token_hash IS NOT NULL)
- check `auth_sessions_version_check`: CHECK ((version > 0))
- check `auth_sessions_check`: CHECK (((expires_at > issued_at) AND ((revoked_at IS NULL) OR (revoked_at >= issued_at))))
- check `auth_sessions_refresh_token_hash_check`: CHECK ((refresh_token_hash ~ '^[0-9a-f]{64}$'::text))
- check `auth_sessions_access_hash_format`: CHECK (((access_token_hash IS NULL) OR (access_token_hash ~ '^[0-9a-f]{64}$'::text)))
- check `auth_sessions_previous_hash_format`: CHECK (((previous_refresh_hash IS NULL) OR (previous_refresh_hash ~ '^[0-9a-f]{64}$'::text)))
- check `auth_sessions_access_pair`: CHECK (((access_token_hash IS NULL) = (access_expires_at IS NULL)))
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

- check `case_evidence_ref_check`: CHECK ((ref ~ '^(/assets/|/api/v1/media/|https://)'::text))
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
| attribute_schema | jsonb | * | '[]'::jsonb |  |

- check `categories_status_check`: CHECK ((status = ANY (ARRAY['ACTIVE'::text, 'INACTIVE'::text])))
- check `categories_version_check`: CHECK ((version > 0))
- check `categories_schema_array`: CHECK ((jsonb_typeof(attribute_schema) = 'array'::text))
- trigger `retain_categories` → `deny_history_change()`

## `conversation_messages`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| conversation_id | uuid | * |  | FK → conversations.id |
| sender_id | uuid | * |  | FK → users.id |
| body | text | * |  |  |
| masked | boolean | * | false |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| start_hash | text | yes |  |  |
| context_subject | text | yes |  |  |
| context_order_id | uuid | yes |  | FK → orders.id |
| context_case_id | uuid | yes |  | FK → order_cases.id |

- check `conversation_messages_body_check`: CHECK (((length(btrim(body)) >= 1) AND (length(btrim(body)) <= 1000)))
- check `conversation_messages_context_subject_check`: CHECK (((length(context_subject) >= 3) AND (length(context_subject) <= 120)))
- check `conversation_message_case_requires_order`: CHECK (((context_case_id IS NULL) OR (context_order_id IS NOT NULL)))
- trigger `immutable_conversation_messages` → `deny_history_change()`

## `conversation_reads`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| conversation_id | uuid | * |  | PK, FK → conversations.id |
| user_id | uuid | * |  | PK, FK → users.id |
| last_read_at | timestamp with time zone | * |  |  |

## `conversations`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| kind | text | * |  |  |
| buyer_id | uuid | * |  | FK → users.id |
| seller_id | uuid | yes |  | FK → users.id |
| order_id | uuid | yes |  | FK → orders.id |
| case_id | uuid | yes |  | FK → order_cases.id |
| subject | text | * |  |  |
| status | text | * | 'OPEN'::text |  |
| assigned_to | uuid | yes |  | FK → users.id |
| assigned_at | timestamp with time zone | yes |  |  |
| closed_at | timestamp with time zone | yes |  |  |
| closed_by | uuid | yes |  | FK → users.id |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| last_message_at | timestamp with time zone | * | clock_timestamp() |  |
| support_primary | boolean | * | false |  |
| topic | text | yes |  |  |

- partial unique index `conversations_one_open_per_order` (order_id) WHERE ((kind = 'ORDER'::text) AND (status = 'OPEN'::text))
- partial unique index `conversations_one_open_per_shop` (buyer_id, seller_id) WHERE ((kind = 'SHOP'::text) AND (status = 'OPEN'::text))
- partial unique index `conversations_primary_support_per_account` (buyer_id) WHERE support_primary
- check `conversations_subject_check`: CHECK (((length(btrim(subject)) >= 3) AND (length(btrim(subject)) <= 120)))
- check `conversations_status_check`: CHECK ((status = ANY (ARRAY['OPEN'::text, 'CLOSED'::text])))
- check `conversations_order_shape`: CHECK (((kind = 'ORDER'::text) = ((seller_id IS NOT NULL) AND (order_id IS NOT NULL))))
- check `conversations_closed_shape`: CHECK (((status = 'CLOSED'::text) = ((closed_at IS NOT NULL) AND (closed_by IS NOT NULL))))
- check `conversations_assigned_shape`: CHECK ((((assigned_to IS NULL) = (assigned_at IS NULL)) AND ((kind = 'SUPPORT'::text) OR (assigned_to IS NULL))))
- check `conversations_support_primary`: CHECK (((kind = 'SUPPORT'::text) OR (NOT support_primary)))
- check `conversations_topic_values`: CHECK (((topic IS NULL) OR (topic = ANY (ARRAY['DELIVERY'::text, 'REFUND'::text, 'PAYMENT'::text, 'AUCTION'::text, 'ACCOUNT'::text, 'PRODUCT'::text, 'COUPON'::text, 'OTHER'::text]))))
- check `conversations_topic_support`: CHECK (((topic IS NULL) OR (kind = 'SUPPORT'::text)))
- check `conversations_kind_check`: CHECK ((kind = ANY (ARRAY['SUPPORT'::text, 'ORDER'::text, 'SHOP'::text])))
- check `conversations_shop_shape`: CHECK (((kind <> 'SHOP'::text) OR ((seller_id IS NOT NULL) AND (order_id IS NULL) AND (case_id IS NULL) AND (seller_id <> buyer_id))))
- trigger `guard_conversations` → `guard_conversation()`

## `coupon_redemptions`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| coupon_id | uuid | * |  | FK → coupons.id |
| order_id | uuid | * |  | FK → orders.id |
| user_id | uuid | * |  | FK → users.id |
| kind | text | * |  |  |
| amount | bigint | * |  |  |
| funded_by | text | * | 'PLATFORM'::text |  |
| state | text | * | 'APPLIED'::text |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| released_at | timestamp with time zone | yes |  |  |

- composite constraint coupon_redemptions_uq: (order_id, coupon_id)
- check `coupon_redemptions_amount_check`: CHECK ((amount > 0))
- check `coupon_redemptions_kind_check`: CHECK ((kind = ANY (ARRAY['PERCENT'::text, 'AMOUNT'::text, 'FREESHIP'::text])))
- check `coupon_redemptions_funded_by_check`: CHECK ((funded_by = ANY (ARRAY['PLATFORM'::text, 'SELLER'::text])))
- check `coupon_redemptions_state_check`: CHECK ((state = ANY (ARRAY['APPLIED'::text, 'RELEASED'::text])))
- check `coupon_redemptions_check`: CHECK (((state = 'RELEASED'::text) = (released_at IS NOT NULL)))
- trigger `guard_coupon_redemptions` → `guard_coupon_redemption()`

## `coupons`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| code | text | * |  | UNIQUE |
| title | text | * |  |  |
| kind | text | * |  |  |
| percent_bps | integer | yes |  |  |
| amount | bigint | yes |  |  |
| max_discount | bigint | yes |  |  |
| min_order | bigint | * | 0 |  |
| category_id | uuid | yes |  | FK → categories.id |
| user_id | uuid | yes |  | FK → users.id |
| grant_on | text | yes |  |  |
| template_id | uuid | yes |  | FK → coupons.id |
| starts_at | timestamp with time zone | * |  |  |
| ends_at | timestamp with time zone | * |  |  |
| total_limit | integer | yes |  |  |
| per_user_limit | integer | * | 1 |  |
| used_count | integer | * | 0 |  |
| status | text | * | 'ACTIVE'::text |  |
| funded_by | text | * | 'PLATFORM'::text |  |
| seller_id | uuid | yes |  | FK → users.id |
| created_by | uuid | yes |  | FK → users.id |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| new_buyer_only | boolean | * | false |  |
| product_id | uuid | yes |  | FK → products.id |

- partial unique index `coupons_one_copy_per_user` (template_id, user_id) WHERE (template_id IS NOT NULL)
- check `coupons_kind_check`: CHECK ((kind = ANY (ARRAY['PERCENT'::text, 'AMOUNT'::text, 'FREESHIP'::text])))
- check `coupons_percent_bps_check`: CHECK (((percent_bps >= 1) AND (percent_bps <= 10000)))
- check `coupons_amount_check`: CHECK ((amount > 0))
- check `coupons_max_discount_check`: CHECK ((max_discount > 0))
- check `coupons_min_order_check`: CHECK ((min_order >= 0))
- check `coupons_grant_on_check`: CHECK ((grant_on = ANY (ARRAY['SIGNUP'::text, 'FIRST_ORDER'::text])))
- check `coupons_total_limit_check`: CHECK ((total_limit > 0))
- check `coupons_per_user_limit_check`: CHECK ((per_user_limit > 0))
- check `coupons_used_count_check`: CHECK ((used_count >= 0))
- check `coupons_funded_by_check`: CHECK ((funded_by = ANY (ARRAY['PLATFORM'::text, 'SELLER'::text])))
- check `coupons_code_format`: CHECK ((code ~ '^[A-Z0-9][A-Z0-9_-]{2,31}$'::text))
- check `coupons_value_by_kind`: CHECK ((((kind = 'PERCENT'::text) = (percent_bps IS NOT NULL)) AND ((kind = 'AMOUNT'::text) = (amount IS NOT NULL))))
- check `coupons_window`: CHECK ((ends_at > starts_at))
- check `coupons_limit`: CHECK (((total_limit IS NULL) OR (used_count <= total_limit)))
- check `coupons_template_shape`: CHECK (((grant_on IS NULL) OR ((user_id IS NULL) AND (template_id IS NULL))))
- check `coupons_copy_shape`: CHECK (((template_id IS NULL) OR (user_id IS NOT NULL)))
- check `coupons_funding`: CHECK ((((funded_by = 'SELLER'::text) = (seller_id IS NOT NULL)) AND ((seller_id IS NULL) OR ((grant_on IS NULL) AND (template_id IS NULL) AND ((kind <> 'FREESHIP'::text) OR (max_discount IS NOT NULL))))))
- check `coupons_draft_unused`: CHECK (((status <> 'DRAFT'::text) OR (used_count = 0)))
- check `coupons_new_buyer_scope`: CHECK (((NOT new_buyer_only) OR ((user_id IS NULL) AND (template_id IS NULL) AND (grant_on IS NULL))))
- check `coupons_product_scope`: CHECK (((product_id IS NULL) OR ((seller_id IS NOT NULL) AND (kind <> 'FREESHIP'::text) AND (category_id IS NULL) AND (grant_on IS NULL) AND (template_id IS NULL))))
- check `coupons_status_values`: CHECK ((status = ANY (ARRAY['DRAFT'::text, 'SCHEDULED'::text, 'ACTIVE'::text, 'INACTIVE'::text, 'ENDED'::text])))
- trigger `check_coupon_ceiling` → `check_coupon_ceiling()`
- trigger `check_coupon_product` → `check_coupon_product()`
- trigger `guard_coupon_delete` → `guard_coupon_delete()`
- trigger `guard_coupon_terms` → `guard_coupon_terms()`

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

## `dossier_appraisals`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| product_id | uuid | * |  | FK → products.id |
| product_title | text | * |  |  |
| category_code | text | * |  |  |
| revision | integer | * |  |  |
| dossier | jsonb | * |  |  |
| requested_by | uuid | * |  | FK → users.id |
| requested_at | timestamp with time zone | * | clock_timestamp() |  |
| claimed_by | uuid | yes |  | FK → users.id |
| claimed_at | timestamp with time zone | yes |  |  |
| completed_at | timestamp with time zone | yes |  |  |
| status | text | * | 'REQUESTED'::text |  |
| outcome | text | yes |  |  |
| note | text | yes |  |  |

- composite constraint dossier_appraisals_product_id_revision_key: (product_id, revision)
- check `dossier_appraisals_category_code_check`: CHECK ((category_code = ANY (ARRAY['CERAMICS'::text, 'CAMERAS'::text])))
- check `dossier_appraisals_revision_check`: CHECK ((revision > 0))
- check `dossier_appraisals_dossier_check`: CHECK ((jsonb_typeof(dossier) = 'object'::text))
- check `dossier_appraisals_outcome_check`: CHECK ((outcome = ANY (ARRAY['CONSISTENT'::text, 'DISCREPANCY'::text, 'INCONCLUSIVE'::text])))
- check `dossier_appraisals_note_check`: CHECK (((char_length(btrim(note)) >= 1) AND (char_length(btrim(note)) <= 1200)))
- check `dossier_appraisals_check`: CHECK ((claimed_by IS DISTINCT FROM requested_by))
- check `dossier_appraisals_check1`: CHECK (((claimed_by IS NULL) = (claimed_at IS NULL)))
- check `dossier_appraisals_check2`: CHECK ((((completed_at IS NULL) = (outcome IS NULL)) AND ((outcome IS NULL) = (note IS NULL))))
- check `dossier_appraisals_check3`: CHECK ((((status = 'REQUESTED'::text) AND (claimed_by IS NULL) AND (completed_at IS NULL)) OR ((status = 'IN_REVIEW'::text) AND (claimed_by IS NOT NULL) AND (completed_at IS NULL)) OR ((status = 'COMPLETED'::text) AND (claimed_by IS NOT NULL) AND (completed_at IS NOT NULL))))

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

## `mail_outbox`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| announcement_id | uuid | * |  | FK → announcements.id |
| user_id | uuid | * |  | FK → users.id |
| to_email | text | * |  |  |
| subject | text | * |  |  |
| body | text | * |  |  |
| state | text | * | 'PENDING'::text |  |
| attempts | integer | * | 0 |  |
| next_attempt_at | timestamp with time zone | * | clock_timestamp() |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| sent_at | timestamp with time zone | yes |  |  |

- composite constraint mail_outbox_once: (announcement_id, user_id)
- check `mail_outbox_state_check`: CHECK ((state = ANY (ARRAY['PENDING'::text, 'SENT'::text, 'FAILED'::text])))
- check `mail_outbox_attempts_check`: CHECK ((attempts >= 0))
- check `mail_outbox_sent_at`: CHECK (((state = 'SENT'::text) = (sent_at IS NOT NULL)))
- trigger `guard_mail_outbox` → `guard_mail_outbox()`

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
| dossier_product_id | uuid | yes |  | FK → products.id |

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

## `order_dossier_snapshots`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| order_item_id | uuid | * |  | PK, FK → order_items.id |
| dossier | jsonb | * |  |  |

- trigger `freeze_order_dossier` → `deny_history_change()`

## `order_evidence`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| order_id | uuid | * |  | FK → orders.id |
| kind | text | * |  |  |
| uploader_id | uuid | * |  | FK → users.id |
| media_ref | text | * |  |  |
| note | text | yes |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- check `order_evidence_kind`: CHECK ((kind = ANY (ARRAY['PACKING'::text, 'UNBOXING'::text])))
- check `order_evidence_ref`: CHECK ((media_ref ~ '^(/api/v1/media/|/assets/|https://)'::text))
- check `order_evidence_note`: CHECK (((note IS NULL) OR (char_length(note) <= 300)))
- trigger `immutable_order_evidence` → `deny_history_change()`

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
- trigger `capture_order_dossier` → `capture_order_dossier()`
- trigger `consistency_order_items` → `guard_consistency()`
- trigger `immutable_order_items` → `deny_history_change()`

## `order_reviews`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| order_id | uuid | * |  | FK → orders.id, FK → order_items.order_id |
| product_id | uuid | yes |  | FK → order_items.product_id |
| rating | smallint | * |  |  |
| comment | text | * |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| edited_at | timestamp with time zone | yes |  |  |
| seller_reply | text | yes |  |  |
| seller_replied_at | timestamp with time zone | yes |  |  |
| hidden_at | timestamp with time zone | yes |  |  |
| hidden_by | uuid | yes |  | FK → users.id |
| hidden_reason | text | yes |  |  |

- partial unique index `order_reviews_one_per_product` (order_id, product_id) WHERE (product_id IS NOT NULL)
- partial unique index `order_reviews_one_shop_per_order` (order_id) WHERE (product_id IS NULL)
- check `order_reviews_rating_check`: CHECK (((rating >= 1) AND (rating <= 5)))
- check `order_reviews_comment_check`: CHECK ((char_length(comment) <= 1000))
- check `order_reviews_seller_reply_check`: CHECK (((char_length(seller_reply) >= 1) AND (char_length(seller_reply) <= 1000)))
- check `order_reviews_hidden_reason_check`: CHECK (((char_length(hidden_reason) >= 1) AND (char_length(hidden_reason) <= 300)))
- check `order_reviews_check`: CHECK (((seller_reply IS NULL) = (seller_replied_at IS NULL)))
- check `order_reviews_check1`: CHECK ((((hidden_at IS NULL) = (hidden_by IS NULL)) AND ((hidden_at IS NULL) = (hidden_reason IS NULL))))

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
| platform_fee_min | integer | * | 0 |  |
| discount_amount | bigint | * | 0 |  |
| shipping_discount | bigint | * | 0 |  |
| seller_discount | bigint | * | 0 |  |
| goods_amount | bigint | yes |  |  |
| sale_amount | bigint | yes |  |  |
| seller_shipping_discount | bigint | * | 0 |  |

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
- check `orders_platform_fee_min_check`: CHECK (((platform_fee_min >= 0) AND (platform_fee_min <= 1000000)))
- check `orders_discount_amount_check`: CHECK ((discount_amount >= 0))
- check `orders_shipping_discount_check`: CHECK ((shipping_discount >= 0))
- check `orders_seller_discount_check`: CHECK ((seller_discount >= 0))
- check `orders_discount_balance`: CHECK (((shipping_discount <= shipping_fee) AND ((sale_amount - discount_amount) >= 1000)))
- check `orders_seller_shipping_discount_check`: CHECK ((((seller_shipping_discount = 0) OR (seller_shipping_discount = shipping_discount)) AND (seller_shipping_discount <= (sale_amount - LEAST(sale_amount, GREATEST(((sale_amount * platform_fee_bps) / 10000), (platform_fee_min)::bigint))))))
- trigger `consistency_orders` → `guard_consistency()`
- trigger `freeze_order_shipping_discount` → `guard_order_shipping_discount()`
- trigger `freeze_orders` → `freeze_orders()`
- trigger `invoice_after_completion` → `invoice_after_completion()`
- trigger `new_order_action` → `guard_new_action()`
- trigger `release_coupons` → `release_coupons_of_cancelled_order()`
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

## `payable_holds`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| order_id | uuid | * |  | FK → orders.id |
| kind | text | * |  |  |
| reason | text | * |  |  |
| placed_by | uuid | yes |  | FK → users.id |
| placed_at | timestamp with time zone | * | clock_timestamp() |  |
| released_at | timestamp with time zone | yes |  |  |
| released_by | uuid | yes |  | FK → users.id |
| release_note | text | yes |  |  |

- partial unique index `payable_holds_one_open_per_kind` (order_id, kind) WHERE (released_at IS NULL)
- check `payable_holds_kind`: CHECK ((kind = ANY (ARRAY['VIOLATION'::text, 'HIGH_VALUE_REVIEW'::text, 'DAILY_LIMIT_REVIEW'::text])))
- check `payable_holds_reason`: CHECK (((char_length(reason) >= 5) AND (char_length(reason) <= 500)))
- check `payable_holds_release`: CHECK ((((released_at IS NULL) AND (released_by IS NULL) AND (release_note IS NULL)) OR ((released_at IS NOT NULL) AND (released_by IS NOT NULL) AND (char_length(COALESCE(release_note, ''::text)) <= 500))))
- trigger `payable_hold_only_releases` → `guard_payable_hold()`
- trigger `retain_payable_holds` → `deny_history_change()`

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

## `product_dossiers`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| product_id | uuid | * |  | PK, FK → products.id |
| revision | integer | * |  |  |
| declaration | jsonb | * |  |  |
| checked_at | timestamp with time zone | yes |  |  |
| checked_by | uuid | yes |  | FK → users.id |

- check `product_dossiers_declaration_check`: CHECK ((jsonb_typeof(declaration) = 'object'::text))
- check `product_dossiers_revision_check`: CHECK ((revision > 0))
- check `product_dossiers_check`: CHECK (((checked_at IS NULL) = (checked_by IS NULL)))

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
| estimated_value | bigint | yes |  |  |
| estimate_basis | text | yes |  |  |
| attributes | jsonb | * | '{}'::jsonb |  |
| document_refs | jsonb | * | '[]'::jsonb |  |
| dossier_revision | integer | * | 0 |  |
| gallery_refs | jsonb | * | '[]'::jsonb |  |

- composite constraint products_uq1: (seller_id, sku_code)
- partial unique index `products_creation_key` (seller_id, creation_key) WHERE (creation_key IS NOT NULL)
- partial unique index `products_sku_generated_unique` (sku_code) WHERE (sku_code ~ '^[0-9]{9}$'::text)
- partial unique index `products_sku_structured_unique` (sku_code) WHERE (sku_code ~ '^[A-Z]{3}-[0-9]{4}-[0-9]{4,}$'::text)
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
- check `products_estimate_range`: CHECK (((estimated_value IS NULL) OR ((estimated_value >= 1000) AND (estimated_value <= 100000000))))
- check `products_estimate_basis_len`: CHECK (((estimate_basis IS NULL) OR (char_length(estimate_basis) <= 500)))
- check `products_attributes_object`: CHECK ((jsonb_typeof(attributes) = 'object'::text))
- check `products_document_refs_array`: CHECK (((jsonb_typeof(document_refs) = 'array'::text) AND (jsonb_array_length(document_refs) <= 5)))
- check `products_dossier_revision_check`: CHECK ((dossier_revision >= 0))
- check `products_gallery_array`: CHECK (((jsonb_typeof(gallery_refs) = 'array'::text) AND (jsonb_array_length(gallery_refs) <= 8)))
- trigger `clear_dossier_on_category_change` → `clear_dossier_on_category_change()`
- trigger `consistency_products` → `guard_consistency()`
- trigger `freeze_products` → `freeze_products()`
- trigger `new_product_action` → `guard_new_action()`
- trigger `record_saved_search_publication` → `record_saved_search_publication()`
- trigger `retain_products` → `deny_history_change()`

## `provider_references`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| reference | text | * |  | PK |
| flow | text | * |  |  |
| subject_id | uuid | * |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- check `provider_references_flow_values`: CHECK ((flow = ANY (ARRAY['ORDER_PAYMENT'::text, 'WALLET_TOPUP'::text, 'SELLER_PACKAGE'::text])))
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

- check `provider_transactions_flow_values`: CHECK ((flow = ANY (ARRAY['ORDER_PAYMENT'::text, 'WALLET_TOPUP'::text, 'SELLER_PACKAGE'::text])))
- trigger `immutable_provider_transactions` → `deny_history_change()`

## `refund_manual_closures`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| refund_id | uuid | * |  | PK, FK → refunds.id |
| outcome | text | * |  |  |
| evidence_kind | text | * |  |  |
| evidence_ref | text | * |  |  |
| note | text | * |  |  |
| closed_by | uuid | * |  | FK → users.id |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- check `refund_manual_closures_outcome`: CHECK ((outcome = ANY (ARRAY['SUCCEEDED'::text, 'FAILED'::text])))
- check `refund_manual_closures_kind`: CHECK ((evidence_kind = ANY (ARRAY['VNPAY_PORTAL'::text, 'VNPAY_SUPPORT'::text, 'BANK_STATEMENT'::text])))
- check `refund_manual_closures_ref`: CHECK ((length(btrim(evidence_ref)) >= 6))
- check `refund_manual_closures_note`: CHECK ((length(btrim(note)) >= 20))
- check `refund_manual_closures_failed_proof`: CHECK (((outcome = 'SUCCEEDED'::text) OR (evidence_kind = ANY (ARRAY['VNPAY_SUPPORT'::text, 'BANK_STATEMENT'::text]))))
- trigger `immutable_refund_manual_closures` → `deny_history_change()`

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

## `saved_search_publications`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| product_id | uuid | * |  | PK, FK → products.id |
| published_at | timestamp with time zone | * | clock_timestamp() |  |
| processed_at | timestamp with time zone | yes |  |  |

## `saved_searches`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| buyer_id | uuid | * |  | FK → users.id |
| name | text | * |  |  |
| q | text | * |  |  |
| maker | text | * |  |  |
| period | text | * |  |  |
| category_id | uuid | yes |  | FK → categories.id |
| min_price | bigint | yes |  |  |
| max_price | bigint | yes |  |  |
| in_stock | boolean | * |  |  |
| alerts | boolean | * |  |  |
| active_since | timestamp with time zone | * | clock_timestamp() |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- check `saved_searches_name_check`: CHECK (((char_length(btrim(name)) >= 1) AND (char_length(btrim(name)) <= 80)))
- check `saved_searches_q_check`: CHECK ((char_length(q) <= 200))
- check `saved_searches_maker_check`: CHECK ((char_length(maker) <= 120))
- check `saved_searches_period_check`: CHECK ((char_length(period) <= 120))
- check `saved_searches_min_price_check`: CHECK ((min_price >= 0))
- check `saved_searches_max_price_check`: CHECK ((max_price >= 0))
- check `saved_searches_check`: CHECK ((min_price <= max_price))
- check `saved_searches_check1`: CHECK (((q <> ''::text) OR (maker <> ''::text) OR (period <> ''::text) OR (category_id IS NOT NULL) OR (min_price IS NOT NULL) OR (max_price IS NOT NULL) OR in_stock))

## `seller_application_documents`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| application_id | uuid | * |  | FK → seller_applications.id |
| position | integer | * |  |  |
| kind | text | * |  |  |
| content_type | text | * |  |  |
| data | bytea | * |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- composite constraint seller_application_documents_application_id_position_key: (application_id, position)
- check `seller_application_documents_position_check`: CHECK ((("position" >= 1) AND ("position" <= 4)))
- check `seller_application_documents_kind_check`: CHECK ((kind = ANY (ARRAY['PAPER'::text, 'SHOP'::text])))
- check `seller_application_documents_content_type_check`: CHECK ((content_type = ANY (ARRAY['image/jpeg'::text, 'image/png'::text, 'image/webp'::text])))
- check `seller_application_documents_data_check`: CHECK (((length(data) >= 1) AND (length(data) <= 716800)))
- trigger `retain_seller_application_documents` → `deny_history_change()`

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
| pickup_address | text | yes |  |  |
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
- check `seller_applications_check`: CHECK (((length(btrim(shop_name)) > 1) AND (length(btrim(contact_name)) > 1) AND ((pickup_address IS NULL) OR (length(btrim(pickup_address)) > 9))))
- check `seller_applications_status_check`: CHECK ((status = ANY (ARRAY['SUBMITTED'::text, 'APPROVED'::text, 'REJECTED'::text])))
- check `seller_applications_applicant_type_check`: CHECK ((applicant_type = ANY (ARRAY['INDIVIDUAL'::text, 'HOUSEHOLD'::text, 'BUSINESS'::text])))
- check `seller_applications_request_hash_check`: CHECK ((request_hash ~ '^[0-9a-f]{64}$'::text))
- check `seller_applications_version_check`: CHECK ((version > 0))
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
- check `seller_fund_ledger_balances`: CHECK (((available_after >= 0) AND (withdrawing_after >= 0) AND (withdrawn_after >= 0)))
- check `seller_fund_ledger_type`: CHECK ((entry_type = ANY (ARRAY['ORDER_RELEASE'::text, 'WITHDRAW_HOLD'::text, 'WITHDRAW_SETTLE'::text, 'WITHDRAW_RELEASE'::text, 'PACKAGE_PURCHASE'::text])))
- check `seller_fund_ledger_subject`: CHECK ((((entry_type = 'ORDER_RELEASE'::text) AND (order_id IS NOT NULL) AND (withdrawal_id IS NULL)) OR ((entry_type = ANY (ARRAY['WITHDRAW_HOLD'::text, 'WITHDRAW_SETTLE'::text, 'WITHDRAW_RELEASE'::text])) AND (withdrawal_id IS NOT NULL)) OR ((entry_type = 'PACKAGE_PURCHASE'::text) AND (order_id IS NULL) AND (withdrawal_id IS NULL))))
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

## `seller_package_payments`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| seller_id | uuid | * |  | FK → users.id |
| package_code | text | * |  |  |
| amount | bigint | * |  |  |
| request_key | text | * |  |  |
| merchant_reference | text | * |  | UNIQUE |
| status | text | * |  |  |
| provider_transaction_id | text | yes |  |  |
| verified_at | timestamp with time zone | yes |  |  |
| reconciliation_due_at | timestamp with time zone | yes |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- composite constraint seller_package_payments_key_uq: (seller_id, request_key)
- check `seller_package_payments_package_code_check`: CHECK ((package_code = ANY (ARRAY['VIP'::text, 'PRO'::text])))
- check `seller_package_payments_amount_check`: CHECK ((amount > 0))
- check `seller_package_payments_status_check`: CHECK ((status = ANY (ARRAY['PENDING'::text, 'UNKNOWN'::text, 'SUCCEEDED'::text, 'FAILED'::text])))
- check `seller_package_payments_success`: CHECK (((status = 'SUCCEEDED'::text) = ((verified_at IS NOT NULL) AND (provider_transaction_id IS NOT NULL))))
- trigger `retain_seller_package_payments` → `deny_history_change()`

## `seller_packages`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| seller_id | uuid | * |  | FK → users.id |
| package_code | text | * |  |  |
| started_at | timestamp with time zone | * | clock_timestamp() |  |
| expires_at | timestamp with time zone | * |  |  |
| price_amount | bigint | * |  |  |
| purchase_reference | text | * |  | UNIQUE |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- check `seller_packages_code`: CHECK ((package_code = ANY (ARRAY['VIP'::text, 'PRO'::text])))
- check `seller_packages_price`: CHECK ((price_amount > 0))
- check `seller_packages_window`: CHECK ((expires_at > started_at))
- trigger `immutable_seller_packages` → `deny_history_change()`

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
| seller_shipping_discount | bigint | * | 0 |  |

- check `seller_payables_goods_amount_check`: CHECK ((goods_amount > 0))
- check `seller_payables_shipping_fee_check`: CHECK ((shipping_fee >= 0))
- check `seller_payables_fee_bps_check`: CHECK (((fee_bps >= 0) AND (fee_bps <= 3000)))
- check `seller_payables_platform_fee_check`: CHECK ((platform_fee >= 0))
- check `seller_payables_status_check`: CHECK ((status = ANY (ARRAY['PENDING'::text, 'PAID_OUT'::text])))
- check `seller_payables_version_check`: CHECK ((version > 0))
- check `seller_payables_check1`: CHECK (((status = 'PAID_OUT'::text) = ((payout_reference IS NOT NULL) AND (paid_out_at IS NOT NULL) AND (paid_out_by IS NOT NULL))))
- check `seller_payables_refund_check`: CHECK (((refund_amount >= 0) AND (refund_amount <= goods_amount)))
- check `seller_payables_release_check`: CHECK ((((released_at IS NULL) = (released_amount IS NULL)) AND ((released_amount IS NULL) OR (released_amount = GREATEST((net_amount - refund_amount), (0)::bigint)))))
- check `seller_payables_net_check`: CHECK (((net_amount >= 0) AND ((seller_shipping_discount >= 0) AND (seller_shipping_discount <= shipping_fee)) AND (net_amount = ((goods_amount - platform_fee) - seller_shipping_discount))))
- trigger `retain_seller_payables` → `deny_history_change()`
- trigger `state_seller_payables` → `guard_payable()`

## `seller_profiles`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| seller_id | uuid | * |  | PK, FK → users.id |
| verification_status | text | * | 'NONE'::text |  |
| verification_note | text | yes |  |  |
| requested_at | timestamp with time zone | yes |  |  |
| verified_at | timestamp with time zone | yes |  |  |
| verified_by | uuid | yes |  | FK → users.id |
| enhanced | boolean | * | false |  |
| level_override | integer | yes |  |  |
| version | integer | * | 1 |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| updated_at | timestamp with time zone | * | clock_timestamp() |  |

- check `seller_profiles_verified`: CHECK (((verification_status = 'VERIFIED'::text) = (verified_at IS NOT NULL)))
- check `seller_profiles_status`: CHECK ((verification_status = ANY (ARRAY['NONE'::text, 'PENDING'::text, 'VERIFIED'::text, 'REJECTED'::text])))
- check `seller_profiles_override`: CHECK (((level_override IS NULL) OR ((level_override >= 0) AND (level_override <= 3))))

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
| carrier_status | text | yes |  |  |
| failure_reason | text | yes |  |  |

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
- check `shipments_failure_reason_check`: CHECK (((failure_reason IS NULL) OR (length(failure_reason) <= 300)))
- trigger `consistency_shipments` → `guard_consistency()`
- trigger `freeze_shipments` → `freeze_shipments()`
- trigger `retain_shipments` → `deny_history_change()`
- trigger `state_shipments` → `guard_state_change()`

## `shop_follows`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| buyer_id | uuid | * |  | PK, FK → users.id |
| seller_id | uuid | * |  | PK, FK → users.id |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- check `shop_follows_check`: CHECK ((buyer_id <> seller_id))

## `sku_counters`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| prefix | text | * |  | PK |
| period | text | * |  | PK |
| last_value | integer | * |  |  |

- check `sku_counters_prefix_format`: CHECK ((prefix ~ '^[A-Z]{3}$'::text))
- check `sku_counters_period_format`: CHECK ((period ~ '^[0-9]{4}$'::text))
- check `sku_counters_positive`: CHECK ((last_value > 0))

## `support_assistant_quota`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| quota_day | date | * |  | PK |
| bucket | text | * |  | PK |
| calls | integer | * |  |  |

- check `support_assistant_quota_calls_check`: CHECK ((calls > 0))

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
| province_code | text | yes |  | FK → admin_wards.province_code |
| ward_code | text | yes |  | FK → admin_wards.code |
| street_line | text | yes |  |  |

- composite constraint user_addresses_uq1: (id, user_id)
- partial unique index `user_addresses_one_default` (user_id) WHERE (is_default AND is_active)
- check `user_addresses_check`: CHECK (((NOT is_default) OR is_active))
- check `user_addresses_check1`: CHECK (((length(btrim((label)::text)) > 0) AND (length(btrim((contact_name)::text)) > 0) AND (length(btrim((contact_phone)::text)) > 0) AND (length(btrim(address_line)) > 0)))
- check `user_addresses_geo_complete`: CHECK ((((province_code IS NULL) AND (ward_code IS NULL) AND (street_line IS NULL)) OR ((province_code IS NOT NULL) AND (ward_code IS NOT NULL) AND (length(btrim(street_line)) > 0))))
- trigger `freeze_address_owner` → `freeze_address_owner()`
- trigger `retain_user_addresses` → `deny_history_change()`

## `user_consents`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| user_id | uuid | * |  | PK, FK → users.id |
| document | text | * |  | PK |
| version | text | * |  | PK |
| accepted_at | timestamp with time zone | * | clock_timestamp() |  |

- check `user_consents_document_check`: CHECK ((document = ANY (ARRAY['TERMS'::text, 'PRIVACY'::text, 'AUCTION'::text, 'SELLER'::text])))
- check `user_consents_version_check`: CHECK (((length(btrim(version)) >= 1) AND (length(btrim(version)) <= 20)))
- trigger `immutable_user_consents` → `deny_history_change()`

## `user_identities`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| provider | text | * |  | PK |
| subject | text | * |  | PK |
| user_id | uuid | * |  | FK → users.id |
| email | text | * |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- composite constraint user_identities_one_per_provider: (provider, user_id)
- check `user_identities_provider_check`: CHECK ((provider = 'GOOGLE'::text))
- check `user_identities_subject_check`: CHECK (((length(subject) >= 1) AND (length(subject) <= 255)))
- check `user_identities_email_check`: CHECK ((email = lower(btrim(email))))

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
| email_verified_at | timestamp with time zone | yes |  |  |
| otp_exempt | boolean | * | false |  |

- check `users_status_check`: CHECK ((status = ANY (ARRAY['ACTIVE'::text, 'DISABLED'::text, 'DELETED'::text])))
- check `users_version_check`: CHECK ((version > 0))
- check `users_email_check`: CHECK (((email = lower(btrim(email))) AND (POSITION(('@'::text) IN (email)) > 1)))
- trigger `admin_after_users` → `guard_last_admin()`
- trigger `consistency_users` → `guard_consistency()`
- trigger `retain_users` → `deny_history_change()`

## `vnpay_refund_requests`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| refund_id | uuid | * |  | PK, FK → refunds.id |
| request_id | text | * |  | UNIQUE |
| transaction_type | text | * |  |  |
| txn_ref | text | * |  |  |
| amount | bigint | * |  |  |
| original_transaction_no | text | * |  |  |
| original_transaction_date | text | * |  |  |
| created_by | text | * |  |  |
| create_date | text | * |  |  |
| order_info | text | * |  |  |
| stage | text | * |  |  |
| sent_at | timestamp with time zone | yes |  |  |
| answered_at | timestamp with time zone | yes |  |  |
| response_id | text | yes |  |  |
| response_code | text | yes |  |  |
| response_message | text | yes |  |  |
| response_transaction_status | text | yes |  |  |
| response_transaction_type | text | yes |  |  |
| response_transaction_no | text | yes |  |  |
| response_order_info | text | yes |  |  |
| response_pay_date | text | yes |  |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

- check `vnpay_refund_requests_type`: CHECK ((transaction_type = ANY (ARRAY['02'::text, '03'::text])))
- check `vnpay_refund_requests_amount`: CHECK ((amount > 0))
- check `vnpay_refund_requests_stage`: CHECK ((stage = ANY (ARRAY['PREPARED'::text, 'SENT'::text, 'ANSWERED'::text, 'UNREADABLE'::text])))
- check `vnpay_refund_requests_sent`: CHECK (((stage = 'PREPARED'::text) OR (sent_at IS NOT NULL)))
- check `vnpay_refund_requests_answered`: CHECK (((stage = 'ANSWERED'::text) = ((answered_at IS NOT NULL) AND (response_code IS NOT NULL))))
- trigger `retain_vnpay_refund_requests` → `deny_history_change()`
- trigger `vnpay_refund_request_guard` → `guard_vnpay_refund_request()`

## `wallet_bank_accounts`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| user_id | uuid | * |  | FK → users.id |
| bank_code | text | * |  |  |
| account_number | text | * |  |  |
| account_holder | text | * |  |  |
| status | text | * | 'ACTIVE'::text |  |
| verified_at | timestamp with time zone | * | clock_timestamp() |  |
| created_at | timestamp with time zone | * | clock_timestamp() |  |
| removed_at | timestamp with time zone | yes |  |  |

- partial unique index `wallet_bank_accounts_active_uq` (user_id, bank_code, account_number) WHERE (status = 'ACTIVE'::text)
- check `wallet_bank_accounts_bank_check`: CHECK ((bank_code ~ '^[A-Z0-9]{2,12}$'::text))
- check `wallet_bank_accounts_number_check`: CHECK ((account_number ~ '^[0-9]{6,19}$'::text))
- check `wallet_bank_accounts_holder_check`: CHECK ((length(btrim(account_holder)) >= 2))
- check `wallet_bank_accounts_status_values`: CHECK ((status = ANY (ARRAY['ACTIVE'::text, 'REMOVED'::text])))
- check `wallet_bank_accounts_removed_check`: CHECK (((status = 'REMOVED'::text) = (removed_at IS NOT NULL)))
- trigger `retain_wallet_bank_accounts` → `deny_history_change()`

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
| withdrawal_id | uuid | yes |  | FK → wallet_withdrawals.id |

- partial unique index `wallet_ledger_one_payment` (payment_id) WHERE (payment_id IS NOT NULL)
- partial unique index `wallet_ledger_one_refund` (refund_id) WHERE (refund_id IS NOT NULL)
- partial unique index `wallet_ledger_one_topup` (topup_id) WHERE (topup_id IS NOT NULL)
- partial unique index `wallet_ledger_one_withdrawal` (withdrawal_id) WHERE (source = 'WITHDRAWAL'::text)
- partial unique index `wallet_ledger_one_withdrawal_return` (withdrawal_id) WHERE (source = 'WITHDRAWAL_RETURN'::text)
- check `wallet_ledger_entry_values`: CHECK ((entry_type = ANY (ARRAY['CREDIT'::text, 'DEBIT'::text])))
- check `wallet_ledger_amount_check`: CHECK (((amount > 0) AND (balance_after >= 0)))
- check `wallet_ledger_source_check`: CHECK ((((source = 'TOPUP'::text) AND (entry_type = 'CREDIT'::text) AND (topup_id IS NOT NULL) AND (payment_id IS NULL) AND (refund_id IS NULL) AND (withdrawal_id IS NULL)) OR ((source = 'ORDER_PAYMENT'::text) AND (entry_type = 'DEBIT'::text) AND (payment_id IS NOT NULL) AND (topup_id IS NULL) AND (refund_id IS NULL) AND (withdrawal_id IS NULL)) OR ((source = 'REFUND'::text) AND (entry_type = 'CREDIT'::text) AND (refund_id IS NOT NULL) AND (topup_id IS NULL) AND (payment_id IS NULL) AND (withdrawal_id IS NULL)) OR ((source = 'WITHDRAWAL'::text) AND (entry_type = 'DEBIT'::text) AND (withdrawal_id IS NOT NULL) AND (topup_id IS NULL) AND (payment_id IS NULL) AND (refund_id IS NULL)) OR ((source = 'WITHDRAWAL_RETURN'::text) AND (entry_type = 'CREDIT'::text) AND (withdrawal_id IS NOT NULL) AND (topup_id IS NULL) AND (payment_id IS NULL) AND (refund_id IS NULL))))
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

## `wallet_withdrawals`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| id | uuid | * | gen_random_uuid() | PK |
| wallet_id | uuid | * |  | FK → wallets.id |
| user_id | uuid | * |  | FK → users.id |
| account_id | uuid | * |  | FK → wallet_bank_accounts.id |
| request_key | text | * |  |  |
| request_hash | text | * |  |  |
| amount | bigint | * |  |  |
| bank_code | text | * |  |  |
| account_number | text | * |  |  |
| account_holder | text | * |  |  |
| reference | text | * |  | UNIQUE |
| status | text | * | 'PROCESSING'::text |  |
| requested_at | timestamp with time zone | * | clock_timestamp() |  |
| due_at | timestamp with time zone | * |  |  |
| submitted_at | timestamp with time zone | yes |  |  |
| finished_at | timestamp with time zone | yes |  |  |
| last_checked_at | timestamp with time zone | yes |  |  |
| bank_transaction_id | text | yes |  |  |
| failure_code | text | yes |  |  |
| note | text | yes |  |  |
| version | integer | * | 1 |  |

- composite constraint wallet_withdrawals_key_uq: (wallet_id, request_key)
- check `wallet_withdrawals_amount_check`: CHECK ((amount > 0))
- check `wallet_withdrawals_hash_check`: CHECK ((request_hash ~ '^[0-9a-f]{64}$'::text))
- check `wallet_withdrawals_status_values`: CHECK ((status = ANY (ARRAY['PROCESSING'::text, 'UNKNOWN'::text, 'SUCCEEDED'::text, 'FAILED'::text])))
- check `wallet_withdrawals_success_check`: CHECK (((status = 'SUCCEEDED'::text) = (bank_transaction_id IS NOT NULL)))
- check `wallet_withdrawals_final_check`: CHECK (((status = ANY (ARRAY['SUCCEEDED'::text, 'FAILED'::text])) = (finished_at IS NOT NULL)))
- check `wallet_withdrawals_version_check`: CHECK ((version > 0))
- trigger `retain_wallet_withdrawals` → `deny_history_change()`
- trigger `state_wallet_withdrawals` → `guard_wallet_withdrawal()`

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

## `wishlist_items`

| Column | Type | Null | Default | Key |
|---|---|---|---|---|
| user_id | uuid | * |  | PK, FK → users.id |
| product_id | uuid | * |  | PK, FK → products.id |
| created_at | timestamp with time zone | * | clock_timestamp() |  |

## Functions defined by the application schema

`apply_inventory_movement`, `apply_shipment_event`, `assert_auction`, `assert_order`, `assert_product`, `assert_reputation`, `assert_seller_funds`, `assert_wallet`, `capture_auction_dossier`, `capture_order_dossier`, `check_coupon_ceiling`, `check_coupon_product`, `clear_dossier_on_category_change`, `deny_history_change`, `freeze_address_owner`, `freeze_auth_sessions`, `freeze_catalog_code`, `freeze_delivery_address_owner`, `freeze_inventory_reservations`, `freeze_orders`, `freeze_payments`, `freeze_products`, `freeze_shipments`, `guard_assistant_action`, `guard_auction_event_change`, `guard_case_state`, `guard_consistency`, `guard_conversation`, `guard_coupon_delete`, `guard_coupon_redemption`, `guard_coupon_terms`, `guard_invoice`, `guard_last_admin`, `guard_mail_outbox`, `guard_new_action`, `guard_notification`, `guard_order_shipping_discount`, `guard_payable`, `guard_payable_hold`, `guard_refund_state`, `guard_refund_total`, `guard_reputation_consistency`, `guard_reputation_entry`, `guard_seller_application`, `guard_seller_funds_consistency`, `guard_seller_release`, `guard_slot_release`, `guard_state_change`, `guard_suspension_change`, `guard_vnpay_refund_request`, `guard_wallet_consistency`, `guard_wallet_identity`, `guard_wallet_topup`, `guard_wallet_withdrawal`, `guard_withdrawal_change`, `guard_withdrawal_ledger`, `invoice_after_completion`, `issue_invoice`, `move_auction_event`, `place_bid`, `record_saved_search_publication`, `release_coupons_of_cancelled_order`, `user_has_permission`
