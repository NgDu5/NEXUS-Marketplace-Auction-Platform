# ERD (Mermaid)

Generated from the live database by `BE/scripts/gen-schema-docs.py` (tables: `nexus.dbml` / `schema.sql` / [data-dictionary.md](data-dictionary.md)). GitHub, VS Code and most Markdown viewers render the diagram.

Reading a line `parent ||--o| child`: the left mark is how many PARENT rows one child has (`||` exactly one = FK NOT NULL, `|o` zero or one = FK nullable); the right mark is how many CHILD rows one parent can have (`o|` zero or one = the FK columns are unique, `o{` zero or more).

```mermaid
erDiagram
  admin_provinces ||--o{ admin_wards : "province_code"
  users |o--o{ announcements : "created_by"
  users ||--o{ assistant_actions : "user_id"
  users ||--o{ assistant_turns : "user_id"
  auctions ||--o| auction_dossier_snapshots : "auction_id"
  users ||--o{ auction_event_changes : "changed_by"
  auction_events ||--o{ auction_event_changes : "event_id"
  auctions ||--o{ auction_extensions : "auction_id"
  bids ||--o| auction_extensions : "bid_id"
  auctions ||--o{ auction_watch : "auction_id"
  users ||--o{ auction_watch : "buyer_id"
  users |o--o{ auctions : "cancelled_by"
  auction_events |o--o{ auctions : "event_id"
  products ||--o{ auctions : "product_id"
  bids |o--o| auctions : "highest_bid_id,id"
  bids |o--o| auctions : "winning_bid_id,id"
  user_addresses ||--o{ auctions : "pickup_address_id"
  auctions |o--o{ auctions : "relist_of"
  users |o--o{ audit_logs : "actor_id"
  products |o--o{ audit_logs : "product_id"
  orders |o--o{ audit_logs : "order_id"
  payments |o--o{ audit_logs : "payment_id"
  auctions |o--o{ audit_logs : "auction_id"
  inventory_reservations |o--o{ audit_logs : "reservation_id"
  shipments |o--o{ audit_logs : "shipment_id"
  users |o--o{ auth_otp_challenges : "user_id"
  users ||--o{ auth_sessions : "user_id"
  reputation_ledger ||--o{ bid_suspension_violations : "penalty_entry_id"
  buyer_bid_suspensions ||--o{ bid_suspension_violations : "suspension_id"
  auctions ||--o{ bids : "auction_id"
  users ||--o{ bids : "bidder_id"
  reputation_ledger |o--o{ buyer_bid_suspensions : "lifted_by_entry_id"
  reputation_ledger ||--o| buyer_bid_suspensions : "triggering_entry_id"
  users ||--o{ buyer_bid_suspensions : "user_id"
  users ||--o| buyer_reputation : "user_id"
  carts ||--o{ cart_items : "cart_id"
  products ||--o{ cart_items : "product_id"
  users ||--o| carts : "user_id"
  order_cases ||--o{ case_evidence : "case_id"
  users ||--o{ case_evidence : "added_by"
  order_cases ||--o{ case_notes : "case_id"
  users |o--o{ case_notes : "author_id"
  order_cases |o--o{ conversation_messages : "context_case_id"
  orders |o--o{ conversation_messages : "context_order_id"
  conversations ||--o{ conversation_messages : "conversation_id"
  users ||--o{ conversation_messages : "sender_id"
  conversations ||--o{ conversation_reads : "conversation_id"
  users ||--o{ conversation_reads : "user_id"
  users |o--o{ conversations : "assigned_to"
  users ||--o{ conversations : "buyer_id"
  order_cases |o--o{ conversations : "case_id"
  users |o--o{ conversations : "closed_by"
  orders |o--o{ conversations : "order_id"
  users |o--o{ conversations : "seller_id"
  coupons ||--o{ coupon_redemptions : "coupon_id"
  orders ||--o{ coupon_redemptions : "order_id"
  users ||--o{ coupon_redemptions : "user_id"
  categories |o--o{ coupons : "category_id"
  users |o--o{ coupons : "created_by"
  products |o--o{ coupons : "product_id"
  users |o--o{ coupons : "seller_id"
  coupons |o--o{ coupons : "template_id"
  users |o--o{ coupons : "user_id"
  users ||--o{ delivery_addresses : "user_id"
  admin_wards ||--o{ delivery_addresses : "ward_code,province_code"
  users |o--o{ dossier_appraisals : "claimed_by"
  products ||--o{ dossier_appraisals : "product_id"
  users ||--o{ dossier_appraisals : "requested_by"
  products ||--o{ inventory_movements : "product_id"
  inventory_reservations |o--o{ inventory_movements : "reservation_id"
  users |o--o{ inventory_movements : "actor_id"
  products ||--o{ inventory_reservations : "product_id"
  order_items |o--o| inventory_reservations : "order_item_id"
  auctions |o--o| inventory_reservations : "auction_id"
  orders ||--o| invoices : "order_id"
  announcements ||--o{ mail_outbox : "announcement_id"
  users ||--o{ mail_outbox : "user_id"
  products |o--o{ media_files : "dossier_product_id"
  users ||--o{ media_files : "owner_id"
  users ||--o{ notifications : "user_id"
  orders ||--o{ order_cases : "order_id"
  users |o--o{ order_cases : "opened_by"
  users |o--o{ order_cases : "assigned_to"
  users |o--o{ order_cases : "decided_by"
  order_items ||--o| order_dossier_snapshots : "order_item_id"
  orders ||--o{ order_evidence : "order_id"
  users ||--o{ order_evidence : "uploader_id"
  orders ||--o{ order_items : "order_id"
  products ||--o{ order_items : "product_id"
  users |o--o{ order_reviews : "hidden_by"
  orders ||--o{ order_reviews : "order_id"
  order_items |o--o{ order_reviews : "order_id,product_id"
  delivery_addresses |o--o{ orders : "delivery_address_id"
  users ||--o{ orders : "buyer_id"
  users ||--o{ orders : "seller_id"
  auctions |o--o| orders : "auction_id"
  user_addresses ||--o{ orders : "pickup_address_id,seller_id"
  users |o--o{ orders : "payment_review_resolved_by"
  users ||--o{ password_reset_tokens : "user_id"
  orders ||--o{ payable_holds : "order_id"
  users |o--o{ payable_holds : "placed_by"
  users |o--o{ payable_holds : "released_by"
  payments ||--o{ payment_events : "payment_id"
  orders ||--o{ payment_events : "order_id"
  orders ||--o{ payment_review_actions : "order_id"
  users |o--o{ payment_review_actions : "actor_id"
  orders ||--o{ payments : "order_id"
  users |o--o{ product_dossiers : "checked_by"
  products ||--o| product_dossiers : "product_id"
  users ||--o{ products : "seller_id"
  categories ||--o{ products : "category_id"
  users |o--o{ products : "moderated_by"
  refunds ||--o| refund_manual_closures : "refund_id"
  users ||--o{ refund_manual_closures : "closed_by"
  order_cases |o--o{ refunds : "case_id"
  orders ||--o{ refunds : "order_id"
  payments ||--o{ refunds : "payment_id"
  payment_events |o--o{ refunds : "payment_event_id"
  users |o--o{ refunds : "requested_by"
  users |o--o{ refunds : "approved_by"
  users |o--o{ reputation_ledger : "actor_id"
  orders ||--o{ reputation_ledger : "order_id"
  reputation_ledger |o--o{ reputation_ledger : "reverses_entry_id"
  users ||--o{ reputation_ledger : "user_id"
  roles ||--o{ role_permissions : "role_id"
  permissions ||--o{ role_permissions : "permission_id"
  products ||--o| saved_search_publications : "product_id"
  users ||--o{ saved_searches : "buyer_id"
  categories |o--o{ saved_searches : "category_id"
  seller_applications ||--o{ seller_application_documents : "application_id"
  users ||--o{ seller_applications : "user_id"
  users |o--o{ seller_applications : "decided_by"
  auction_events ||--o{ seller_event_slots : "event_id"
  users ||--o{ seller_event_slots : "seller_id"
  orders |o--o{ seller_fund_ledger : "order_id"
  users ||--o{ seller_fund_ledger : "seller_id"
  seller_withdrawals |o--o{ seller_fund_ledger : "withdrawal_id"
  users ||--o| seller_funds : "seller_id"
  users ||--o{ seller_package_payments : "seller_id"
  users ||--o{ seller_packages : "seller_id"
  orders ||--o| seller_payables : "order_id"
  users ||--o{ seller_payables : "seller_id"
  users |o--o{ seller_payables : "paid_out_by"
  users |o--o{ seller_profiles : "verified_by"
  users ||--o| seller_profiles : "seller_id"
  users ||--o{ seller_withdrawals : "seller_id"
  orders ||--o| shipments : "order_id"
  users ||--o{ shop_follows : "buyer_id"
  users ||--o{ shop_follows : "seller_id"
  users ||--o{ user_addresses : "user_id"
  admin_wards |o--o{ user_addresses : "ward_code,province_code"
  users ||--o{ user_consents : "user_id"
  users ||--o{ user_identities : "user_id"
  roles ||--o{ users : "role_id"
  refunds ||--o| vnpay_refund_requests : "refund_id"
  users ||--o{ wallet_bank_accounts : "user_id"
  users |o--o{ wallet_ledger : "actor_id"
  payments |o--o{ wallet_ledger : "payment_id"
  refunds |o--o{ wallet_ledger : "refund_id"
  wallet_topups |o--o{ wallet_ledger : "topup_id"
  wallets ||--o{ wallet_ledger : "wallet_id"
  wallet_withdrawals |o--o{ wallet_ledger : "withdrawal_id"
  users ||--o{ wallet_topups : "user_id"
  wallets ||--o{ wallet_topups : "wallet_id"
  wallet_bank_accounts ||--o{ wallet_withdrawals : "account_id"
  users ||--o{ wallet_withdrawals : "user_id"
  wallets ||--o{ wallet_withdrawals : "wallet_id"
  users ||--o| wallets : "user_id"
  products ||--o{ wishlist_items : "product_id"
  users ||--o{ wishlist_items : "user_id"
  account_role_migration {
    uuid user_id PK
    text__ previous_roles
    text assigned_role
    text rule
    timestamp_with_time_zone migrated_at
  }
  admin_provinces {
    text code PK
    text name
    boolean supported
  }
  admin_wards {
    text code PK
    text province_code FK
    text name
    boolean listed
  }
  announcements {
    uuid id PK
    text kind
    text message
    uuid entity_id
    uuid created_by FK
    timestamp_with_time_zone created_at
    timestamp_with_time_zone expires_at
  }
  assistant_actions {
    uuid id PK
    uuid user_id FK
    text kind
    jsonb params
    text summary
    text state
    text result
    text result_link
    timestamp_with_time_zone created_at
    timestamp_with_time_zone expires_at
    timestamp_with_time_zone decided_at
  }
  assistant_turns {
    uuid id PK
    uuid user_id FK
    timestamp_with_time_zone created_at
    text outcome
    integer rounds
    text__ tools
    integer proposed
    integer millis
  }
  auction_dossier_snapshots {
    uuid auction_id PK
    jsonb dossier
  }
  auction_event_changes {
    uuid id PK
    uuid event_id FK
    timestamp_with_time_zone old_starts_at
    timestamp_with_time_zone old_base_ends_at
    timestamp_with_time_zone new_starts_at
    timestamp_with_time_zone new_base_ends_at
    text reason
    uuid changed_by FK
    integer lots_moved
    timestamp_with_time_zone changed_at
  }
  auction_events {
    uuid id PK
    text slot_key
    text kind
    timestamp_with_time_zone starts_at
    timestamp_with_time_zone base_ends_at
    timestamp_with_time_zone created_at
  }
  auction_extensions {
    uuid id PK
    uuid auction_id FK
    uuid bid_id FK
    timestamp_with_time_zone previous_ends_at
    timestamp_with_time_zone new_ends_at
    timestamp_with_time_zone created_at
  }
  auction_watch {
    uuid buyer_id PK
    uuid auction_id PK
    boolean remind
    timestamp_with_time_zone created_at
  }
  auctions {
    uuid id PK
    uuid product_id FK
    text creation_key
    text request_hash
    text status
    bigint starting_price
    bigint bid_increment
    timestamp_with_time_zone starts_at
    timestamp_with_time_zone ends_at
    uuid highest_bid_id FK
    uuid winning_bid_id FK
    text sku_snapshot
    text product_title_snapshot
    text product_description_snapshot
    text condition_snapshot
    text image_ref_snapshot
    integer product_version_snapshot
    bigint shipping_fee_snapshot
    text shipping_quote_reference
    uuid pickup_address_id FK
    text pickup_contact_name_snapshot
    text pickup_contact_phone_snapshot
    text pickup_address_snapshot
    timestamp_with_time_zone settled_at
    timestamp_with_time_zone winner_payment_due_at
    integer version
    timestamp_with_time_zone created_at
    timestamp_with_time_zone cancelled_at
    uuid cancelled_by FK
    text cancel_reason
    uuid event_id FK
    timestamp_with_time_zone published_at
    timestamp_with_time_zone result_ready_at
    integer payment_window_seconds
    bigint reserve_price
    bigint buy_now_price
    bigint estimated_value
    boolean bought_now
    integer auto_relist_remaining
    uuid relist_of FK
    integer relist_count
  }
  audit_logs {
    uuid id PK
    text event_key
    uuid actor_id FK
    text actor_kind
    text action
    uuid product_id FK
    uuid order_id FK
    uuid payment_id FK
    uuid auction_id FK
    uuid reservation_id FK
    uuid shipment_id FK
    text old_state
    text new_state
    text reason
    uuid correlation_id
    text details
    timestamp_with_time_zone occurred_at
  }
  auth_otp_challenges {
    uuid id PK
    text purpose
    text email
    uuid user_id FK
    text code_hash
    text payload
    integer attempts
    integer max_attempts
    integer resend_count
    timestamp_with_time_zone created_at
    timestamp_with_time_zone last_sent_at
    timestamp_with_time_zone expires_at
    timestamp_with_time_zone consumed_at
  }
  auth_sessions {
    uuid id PK
    uuid user_id FK
    text refresh_token_hash
    timestamp_with_time_zone issued_at
    timestamp_with_time_zone last_seen_at
    timestamp_with_time_zone expires_at
    timestamp_with_time_zone revoked_at
    integer version
    text access_token_hash
    timestamp_with_time_zone access_expires_at
    text previous_refresh_hash
    timestamp_with_time_zone rotated_at
    integer refresh_count
  }
  auth_throttle {
    text scope PK
    text key_hash PK
    timestamp_with_time_zone window_started_at
    integer attempts
    timestamp_with_time_zone blocked_until
  }
  bid_suspension_violations {
    uuid suspension_id PK
    uuid penalty_entry_id PK
  }
  bids {
    uuid id PK
    uuid auction_id FK
    uuid bidder_id FK
    integer sequence_number
    bigint amount
    text request_key
    text request_hash
    timestamp_with_time_zone accepted_at
  }
  buyer_bid_suspensions {
    uuid id PK
    uuid user_id FK
    uuid triggering_entry_id FK
    timestamp_with_time_zone trigger_at
    timestamp_with_time_zone starts_at
    timestamp_with_time_zone blocked_until
    text reason
    timestamp_with_time_zone lifted_at
    text lift_reason
    uuid lifted_by_entry_id FK
    timestamp_with_time_zone created_at
  }
  buyer_reputation {
    uuid user_id PK
    integer score
    integer version
    timestamp_with_time_zone updated_at
  }
  cart_items {
    uuid id PK
    uuid cart_id FK
    uuid product_id FK
    integer quantity
    timestamp_with_time_zone added_at
  }
  carts {
    uuid id PK
    uuid user_id FK
    integer version
    timestamp_with_time_zone created_at
    timestamp_with_time_zone updated_at
  }
  case_evidence {
    uuid id PK
    uuid case_id FK
    uuid added_by FK
    text ref
    timestamp_with_time_zone created_at
  }
  case_notes {
    uuid id PK
    uuid case_id FK
    uuid author_id FK
    text kind
    text body
    timestamp_with_time_zone created_at
  }
  categories {
    uuid id PK
    text code
    text name
    text status
    integer version
    timestamp_with_time_zone created_at
    jsonb attribute_schema
  }
  conversation_messages {
    uuid id PK
    uuid conversation_id FK
    uuid sender_id FK
    text body
    boolean masked
    timestamp_with_time_zone created_at
    text start_hash
    text context_subject
    uuid context_order_id FK
    uuid context_case_id FK
  }
  conversation_reads {
    uuid conversation_id PK
    uuid user_id PK
    timestamp_with_time_zone last_read_at
  }
  conversations {
    uuid id PK
    text kind
    uuid buyer_id FK
    uuid seller_id FK
    uuid order_id FK
    uuid case_id FK
    text subject
    text status
    uuid assigned_to FK
    timestamp_with_time_zone assigned_at
    timestamp_with_time_zone closed_at
    uuid closed_by FK
    timestamp_with_time_zone created_at
    timestamp_with_time_zone last_message_at
    boolean support_primary
    text topic
  }
  coupon_redemptions {
    uuid id PK
    uuid coupon_id FK
    uuid order_id FK
    uuid user_id FK
    text kind
    bigint amount
    text funded_by
    text state
    timestamp_with_time_zone created_at
    timestamp_with_time_zone released_at
  }
  coupons {
    uuid id PK
    text code
    text title
    text kind
    integer percent_bps
    bigint amount
    bigint max_discount
    bigint min_order
    uuid category_id FK
    uuid user_id FK
    text grant_on
    uuid template_id FK
    timestamp_with_time_zone starts_at
    timestamp_with_time_zone ends_at
    integer total_limit
    integer per_user_limit
    integer used_count
    text status
    text funded_by
    uuid seller_id FK
    uuid created_by FK
    timestamp_with_time_zone created_at
    boolean new_buyer_only
    uuid product_id FK
  }
  delivery_addresses {
    uuid id PK
    uuid user_id FK
    character_varying label
    character_varying recipient_name
    character_varying recipient_phone
    text province_code FK
    text ward_code FK
    text street_line
    boolean is_default
    boolean is_active
    timestamp_with_time_zone created_at
    timestamp_with_time_zone updated_at
  }
  dossier_appraisals {
    uuid id PK
    uuid product_id FK
    text product_title
    text category_code
    integer revision
    jsonb dossier
    uuid requested_by FK
    timestamp_with_time_zone requested_at
    uuid claimed_by FK
    timestamp_with_time_zone claimed_at
    timestamp_with_time_zone completed_at
    text status
    text outcome
    text note
  }
  inventory_movements {
    uuid id PK
    uuid product_id FK
    uuid reservation_id FK
    uuid actor_id FK
    text kind
    integer quantity
    integer delta_on_hand
    integer delta_reserved
    text operation_key
    text request_hash
    text reason
    timestamp_with_time_zone occurred_at
  }
  inventory_reservations {
    uuid id PK
    uuid product_id FK
    uuid order_item_id FK
    uuid auction_id FK
    integer quantity
    text status
    timestamp_with_time_zone expires_at
    timestamp_with_time_zone confirmed_at
    timestamp_with_time_zone transferred_at
    timestamp_with_time_zone released_at
    timestamp_with_time_zone shipped_at
    text release_reason
    text creation_key
    text request_hash
    integer version
    timestamp_with_time_zone created_at
  }
  invoices {
    uuid id PK
    uuid order_id FK
    character_varying invoice_number
    character_varying document_kind
    timestamp_with_time_zone issued_at
    text seller_name_snapshot
    text buyer_name_snapshot
    text seller_address_snapshot
    text buyer_address_snapshot
  }
  mail_outbox {
    uuid id PK
    uuid announcement_id FK
    uuid user_id FK
    text to_email
    text subject
    text body
    text state
    integer attempts
    timestamp_with_time_zone next_attempt_at
    timestamp_with_time_zone created_at
    timestamp_with_time_zone sent_at
  }
  media_files {
    uuid id PK
    uuid owner_id FK
    text content_type
    integer size_bytes
    text sha256
    bytea data
    timestamp_with_time_zone created_at
    uuid dossier_product_id FK
  }
  notifications {
    uuid id PK
    uuid user_id FK
    text kind
    text entity_type
    uuid entity_id
    text title
    text body
    text event_key
    timestamp_with_time_zone created_at
    timestamp_with_time_zone read_at
  }
  order_cases {
    uuid id PK
    uuid order_id FK
    text case_type
    text status
    uuid opened_by FK
    timestamp_with_time_zone opened_at
    text summary
    text complaint_kind
    text detail
    text seller_response
    timestamp_with_time_zone seller_responded_at
    uuid assigned_to FK
    timestamp_with_time_zone assigned_at
    timestamp_with_time_zone due_at
    text return_status
    text return_note
    timestamp_with_time_zone return_updated_at
    text decision
    text decision_note
    uuid decided_by FK
    timestamp_with_time_zone decided_at
    integer version
  }
  order_dossier_snapshots {
    uuid order_item_id PK
    jsonb dossier
  }
  order_evidence {
    uuid id PK
    uuid order_id FK
    text kind
    uuid uploader_id FK
    text media_ref
    text note
    timestamp_with_time_zone created_at
  }
  order_items {
    uuid id PK
    uuid order_id FK
    uuid product_id FK
    integer line_number
    integer quantity
    text sku_snapshot
    text product_title_snapshot
    text product_description_snapshot
    text condition_snapshot
    text image_ref_snapshot
    bigint unit_price_snapshot
    integer product_version_snapshot
  }
  order_reviews {
    uuid id PK
    uuid order_id FK
    uuid product_id FK
    smallint rating
    text comment
    timestamp_with_time_zone created_at
    timestamp_with_time_zone edited_at
    text seller_reply
    timestamp_with_time_zone seller_replied_at
    timestamp_with_time_zone hidden_at
    uuid hidden_by FK
    text hidden_reason
  }
  orders {
    uuid id PK
    text order_number
    uuid buyer_id FK
    uuid seller_id FK
    text source
    uuid auction_id FK
    text checkout_key
    text request_hash
    text status
    text payment_review_status
    text payment_review_reason
    timestamp_with_time_zone payment_review_opened_at
    bigint total_amount
    bigint shipping_fee
    text shipping_quote_reference
    timestamp_with_time_zone payment_due_at
    text recipient_name
    text recipient_phone
    text delivery_address
    text delivery_country
    uuid pickup_address_id FK
    text pickup_contact_name_snapshot
    text pickup_contact_phone_snapshot
    text pickup_address_snapshot
    timestamp_with_time_zone paid_at
    timestamp_with_time_zone completed_at
    timestamp_with_time_zone cancelled_at
    text cancel_reason
    integer version
    timestamp_with_time_zone created_at
    text seller_name_snapshot
    timestamp_with_time_zone payment_review_resolved_at
    uuid payment_review_resolved_by FK
    text payment_review_resolution
    text payment_review_note
    uuid delivery_address_id FK
    text delivery_province_code
    text delivery_province_name
    text delivery_ward_code
    text delivery_ward_name
    timestamp_with_time_zone delivered_at
    timestamp_with_time_zone receipt_due_at
    timestamp_with_time_zone handoff_due_at
    timestamp_with_time_zone refunded_at
    integer platform_fee_bps
    integer platform_fee_min
    bigint discount_amount
    bigint shipping_discount
    bigint seller_discount
    bigint goods_amount
    bigint sale_amount
    bigint seller_shipping_discount
  }
  password_reset_tokens {
    uuid id PK
    uuid user_id FK
    text token_hash
    timestamp_with_time_zone created_at
    timestamp_with_time_zone expires_at
    timestamp_with_time_zone used_at
  }
  payable_holds {
    uuid id PK
    uuid order_id FK
    text kind
    text reason
    uuid placed_by FK
    timestamp_with_time_zone placed_at
    timestamp_with_time_zone released_at
    uuid released_by FK
    text release_note
  }
  payment_events {
    uuid id PK
    uuid payment_id FK
    uuid order_id FK
    text kind
    text provider_transaction_id
    bigint amount
    timestamp_with_time_zone event_at
    text evidence_hash
    timestamp_with_time_zone created_at
  }
  payment_review_actions {
    uuid id PK
    uuid order_id FK
    text action
    uuid actor_id FK
    text decision
    text note
    timestamp_with_time_zone created_at
  }
  payments {
    uuid id PK
    uuid order_id FK
    integer attempt_number
    text request_key
    text request_hash
    text provider_code
    text provider_mode
    text merchant_reference
    text provider_transaction_id
    bigint requested_amount
    bigint confirmed_amount
    text status
    timestamp_with_time_zone initiated_at
    timestamp_with_time_zone dispatched_at
    timestamp_with_time_zone verified_at
    timestamp_with_time_zone last_provider_event_at
    timestamp_with_time_zone reconciliation_due_at
    timestamp_with_time_zone last_reconciled_at
    text reconciliation_note
    text failure_code
    text lease_owner
    timestamp_with_time_zone lease_until
    integer version
    timestamp_with_time_zone provider_paid_at
    timestamp_with_time_zone ipn_received_at
    text provider_pay_date_raw
    boolean paid_on_time
  }
  permissions {
    uuid id PK
    character_varying code
    text description
    boolean is_active
    boolean seller_gated
  }
  product_dossiers {
    uuid product_id PK
    integer revision
    jsonb declaration
    timestamp_with_time_zone checked_at
    uuid checked_by FK
  }
  products {
    uuid id PK
    uuid seller_id FK
    uuid category_id FK
    text sku_code
    text title
    text description
    text condition
    bigint price_amount
    text main_image_ref
    boolean fixed_sale_enabled
    boolean auction_enabled
    integer on_hand_quantity
    integer reserved_quantity
    text status
    integer version
    timestamp_with_time_zone created_at
    timestamp_with_time_zone updated_at
    text moderation_status
    text moderation_reason
    timestamp_with_time_zone submitted_at
    uuid moderated_by FK
    timestamp_with_time_zone moderated_at
    text creation_key
    text creation_hash
    bigint estimated_value
    text estimate_basis
    jsonb attributes
    jsonb document_refs
    integer dossier_revision
    jsonb gallery_refs
  }
  provider_references {
    text reference PK
    text flow
    uuid subject_id
    timestamp_with_time_zone created_at
  }
  provider_transactions {
    text provider_code PK
    text provider_mode PK
    text transaction_id PK
    text flow
    uuid subject_id
    timestamp_with_time_zone created_at
  }
  refund_manual_closures {
    uuid refund_id PK
    text outcome
    text evidence_kind
    text evidence_ref
    text note
    uuid closed_by FK
    timestamp_with_time_zone created_at
  }
  refunds {
    uuid id PK
    uuid order_id FK
    uuid payment_id FK
    uuid payment_event_id FK
    bigint amount
    text reason_code
    uuid case_id FK
    text status
    text request_key
    text provider_code
    text provider_mode
    text merchant_reference
    text provider_transaction_id
    uuid requested_by FK
    uuid approved_by FK
    text note
    text failure_note
    timestamp_with_time_zone requested_at
    timestamp_with_time_zone processed_at
    timestamp_with_time_zone last_reconciled_at
    integer version
  }
  reputation_ledger {
    bigint seq
    uuid id PK
    uuid user_id FK
    text entry_type
    uuid order_id FK
    uuid reverses_entry_id FK
    integer points
    integer score_before
    integer score_after
    text reason
    uuid actor_id FK
    timestamp_with_time_zone created_at
  }
  role_permissions {
    uuid role_id PK
    uuid permission_id PK
  }
  roles {
    uuid id PK
    character_varying code
    character_varying name
    text description
    boolean is_active
  }
  saved_search_publications {
    uuid product_id PK
    timestamp_with_time_zone published_at
    timestamp_with_time_zone processed_at
  }
  saved_searches {
    uuid id PK
    uuid buyer_id FK
    text name
    text q
    text maker
    text period
    uuid category_id FK
    bigint min_price
    bigint max_price
    boolean in_stock
    boolean alerts
    timestamp_with_time_zone active_since
    timestamp_with_time_zone created_at
  }
  seller_application_documents {
    uuid id PK
    uuid application_id FK
    integer position
    text kind
    text content_type
    bytea data
    timestamp_with_time_zone created_at
  }
  seller_applications {
    uuid id PK
    uuid user_id FK
    text status
    text applicant_type
    text shop_name
    text legal_name
    text tax_code
    text identity_number
    text contact_name
    text contact_phone
    text pickup_address
    text payout_bank
    text payout_account_name
    text payout_account_number
    text note
    text request_hash
    timestamp_with_time_zone submitted_at
    timestamp_with_time_zone decided_at
    uuid decided_by FK
    text decision_reason
    integer version
  }
  seller_event_slots {
    uuid event_id PK
    uuid seller_id PK
    integer used
  }
  seller_fund_ledger {
    bigint seq
    uuid id PK
    uuid seller_id FK
    text entry_type
    bigint amount
    uuid order_id FK
    uuid withdrawal_id FK
    text reference
    bigint available_after
    bigint withdrawing_after
    bigint withdrawn_after
    timestamp_with_time_zone created_at
  }
  seller_funds {
    uuid seller_id PK
    bigint available
    bigint withdrawing
    bigint withdrawn
    integer version
    timestamp_with_time_zone updated_at
  }
  seller_package_payments {
    uuid id PK
    uuid seller_id FK
    text package_code
    bigint amount
    text request_key
    text merchant_reference
    text status
    text provider_transaction_id
    timestamp_with_time_zone verified_at
    timestamp_with_time_zone reconciliation_due_at
    timestamp_with_time_zone created_at
  }
  seller_packages {
    uuid id PK
    uuid seller_id FK
    text package_code
    timestamp_with_time_zone started_at
    timestamp_with_time_zone expires_at
    bigint price_amount
    text purchase_reference
    timestamp_with_time_zone created_at
  }
  seller_payables {
    uuid id PK
    uuid order_id FK
    uuid seller_id FK
    bigint goods_amount
    bigint shipping_fee
    integer fee_bps
    bigint platform_fee
    bigint net_amount
    text status
    timestamp_with_time_zone eligible_at
    text payout_reference
    timestamp_with_time_zone paid_out_at
    uuid paid_out_by FK
    integer version
    bigint refund_amount
    bigint released_amount
    timestamp_with_time_zone released_at
    bigint seller_shipping_discount
  }
  seller_profiles {
    uuid seller_id PK
    text verification_status
    text verification_note
    timestamp_with_time_zone requested_at
    timestamp_with_time_zone verified_at
    uuid verified_by FK
    boolean enhanced
    integer level_override
    integer version
    timestamp_with_time_zone created_at
    timestamp_with_time_zone updated_at
  }
  seller_withdrawals {
    uuid id PK
    uuid seller_id FK
    bigint amount
    text request_key
    text request_hash
    text status
    text provider
    text provider_reference
    boolean demo
    text failure_reason
    timestamp_with_time_zone created_at
    timestamp_with_time_zone submitted_at
    timestamp_with_time_zone completed_at
    integer version
  }
  shipments {
    uuid id PK
    uuid order_id FK
    text carrier_code
    text provider_mode
    text request_reference
    text request_hash
    text tracking_code
    text request_status
    text delivery_status
    timestamp_with_time_zone carrier_event_at
    timestamp_with_time_zone last_synced_at
    timestamp_with_time_zone handed_over_at
    timestamp_with_time_zone delivered_at
    integer version
    timestamp_with_time_zone created_at
    timestamp_with_time_zone updated_at
    text carrier_status
    text failure_reason
  }
  shop_follows {
    uuid buyer_id PK
    uuid seller_id PK
    timestamp_with_time_zone created_at
  }
  sku_counters {
    text prefix PK
    text period PK
    integer last_value
  }
  support_assistant_quota {
    date quota_day PK
    text bucket PK
    integer calls
  }
  user_addresses {
    uuid id PK
    uuid user_id FK
    character_varying label
    character_varying contact_name
    character_varying contact_phone
    text address_line
    boolean is_default
    boolean is_active
    timestamp_with_time_zone created_at
    timestamp_with_time_zone updated_at
    text province_code FK
    text ward_code FK
    text street_line
  }
  user_consents {
    uuid user_id PK
    text document PK
    text version PK
    timestamp_with_time_zone accepted_at
  }
  user_identities {
    text provider PK
    text subject PK
    uuid user_id FK
    text email
    timestamp_with_time_zone created_at
  }
  users {
    uuid id PK
    text email
    text full_name
    text phone
    text delivery_address
    text password_hash
    text status
    integer version
    timestamp_with_time_zone created_at
    timestamp_with_time_zone updated_at
    uuid role_id FK
    timestamp_with_time_zone seller_approved_at
    timestamp_with_time_zone email_verified_at
    boolean otp_exempt
  }
  vnpay_refund_requests {
    uuid refund_id PK
    text request_id
    text transaction_type
    text txn_ref
    bigint amount
    text original_transaction_no
    text original_transaction_date
    text created_by
    text create_date
    text order_info
    text stage
    timestamp_with_time_zone sent_at
    timestamp_with_time_zone answered_at
    text response_id
    text response_code
    text response_message
    text response_transaction_status
    text response_transaction_type
    text response_transaction_no
    text response_order_info
    text response_pay_date
    timestamp_with_time_zone created_at
  }
  wallet_bank_accounts {
    uuid id PK
    uuid user_id FK
    text bank_code
    text account_number
    text account_holder
    text status
    timestamp_with_time_zone verified_at
    timestamp_with_time_zone created_at
    timestamp_with_time_zone removed_at
  }
  wallet_ledger {
    uuid id PK
    bigint seq
    uuid wallet_id FK
    text entry_type
    text source
    bigint amount
    bigint balance_after
    text operation_key
    uuid topup_id FK
    uuid payment_id FK
    uuid refund_id FK
    text reference
    uuid actor_id FK
    timestamp_with_time_zone created_at
    uuid withdrawal_id FK
  }
  wallet_topups {
    uuid id PK
    uuid wallet_id FK
    uuid user_id FK
    text request_key
    text request_hash
    bigint amount
    text provider_code
    text provider_mode
    text merchant_reference
    text provider_transaction_id
    bigint confirmed_amount
    text status
    timestamp_with_time_zone initiated_at
    timestamp_with_time_zone dispatched_at
    timestamp_with_time_zone verified_at
    timestamp_with_time_zone last_provider_event_at
    timestamp_with_time_zone reconciliation_due_at
    timestamp_with_time_zone last_reconciled_at
    text reconciliation_note
    text failure_code
    integer version
  }
  wallet_withdrawals {
    uuid id PK
    uuid wallet_id FK
    uuid user_id FK
    uuid account_id FK
    text request_key
    text request_hash
    bigint amount
    text bank_code
    text account_number
    text account_holder
    text reference
    text status
    timestamp_with_time_zone requested_at
    timestamp_with_time_zone due_at
    timestamp_with_time_zone submitted_at
    timestamp_with_time_zone finished_at
    timestamp_with_time_zone last_checked_at
    text bank_transaction_id
    text failure_code
    text note
    integer version
  }
  wallets {
    uuid id PK
    uuid user_id FK
    text currency
    bigint balance
    integer version
    timestamp_with_time_zone created_at
    timestamp_with_time_zone updated_at
  }
  wishlist_items {
    uuid user_id PK
    uuid product_id PK
    timestamp_with_time_zone created_at
  }
```

## Relationships (every foreign key)

| Child table | FK columns | Parent table | Cardinality (parent — child) | ON DELETE | Deferrable |
|---|---|---|---|---|---|
| `admin_wards` | province_code | `admin_provinces` | admin_provinces 1 — 0..* admin_wards | RESTRICT | no |
| `announcements` | created_by (nullable) | `users` | users 0..1 — 0..* announcements | RESTRICT | no |
| `assistant_actions` | user_id | `users` | users 1 — 0..* assistant_actions | RESTRICT | no |
| `assistant_turns` | user_id | `users` | users 1 — 0..* assistant_turns | RESTRICT | no |
| `auction_dossier_snapshots` | auction_id | `auctions` | auctions 1 — 0..1 auction_dossier_snapshots | NO ACTION | no |
| `auction_event_changes` | changed_by | `users` | users 1 — 0..* auction_event_changes | RESTRICT | no |
| `auction_event_changes` | event_id | `auction_events` | auction_events 1 — 0..* auction_event_changes | RESTRICT | no |
| `auction_extensions` | auction_id | `auctions` | auctions 1 — 0..* auction_extensions | RESTRICT | yes |
| `auction_extensions` | bid_id | `bids` | bids 1 — 0..1 auction_extensions | RESTRICT | yes |
| `auction_watch` | auction_id | `auctions` | auctions 1 — 0..* auction_watch | NO ACTION | no |
| `auction_watch` | buyer_id | `users` | users 1 — 0..* auction_watch | NO ACTION | no |
| `auctions` | cancelled_by (nullable) | `users` | users 0..1 — 0..* auctions | RESTRICT | yes |
| `auctions` | event_id (nullable) | `auction_events` | auction_events 0..1 — 0..* auctions | RESTRICT | yes |
| `auctions` | product_id | `products` | products 1 — 0..* auctions | RESTRICT | yes |
| `auctions` | highest_bid_id, id (nullable) | `bids` | bids 0..1 — 0..1 auctions | RESTRICT | yes |
| `auctions` | winning_bid_id, id (nullable) | `bids` | bids 0..1 — 0..1 auctions | RESTRICT | yes |
| `auctions` | pickup_address_id | `user_addresses` | user_addresses 1 — 0..* auctions | RESTRICT | yes |
| `auctions` | relist_of (nullable) | `auctions` | auctions 0..1 — 0..* auctions | RESTRICT | yes |
| `audit_logs` | actor_id (nullable) | `users` | users 0..1 — 0..* audit_logs | RESTRICT | yes |
| `audit_logs` | product_id (nullable) | `products` | products 0..1 — 0..* audit_logs | RESTRICT | yes |
| `audit_logs` | order_id (nullable) | `orders` | orders 0..1 — 0..* audit_logs | RESTRICT | yes |
| `audit_logs` | payment_id (nullable) | `payments` | payments 0..1 — 0..* audit_logs | RESTRICT | yes |
| `audit_logs` | auction_id (nullable) | `auctions` | auctions 0..1 — 0..* audit_logs | RESTRICT | yes |
| `audit_logs` | reservation_id (nullable) | `inventory_reservations` | inventory_reservations 0..1 — 0..* audit_logs | RESTRICT | yes |
| `audit_logs` | shipment_id (nullable) | `shipments` | shipments 0..1 — 0..* audit_logs | RESTRICT | yes |
| `auth_otp_challenges` | user_id (nullable) | `users` | users 0..1 — 0..* auth_otp_challenges | RESTRICT | yes |
| `auth_sessions` | user_id | `users` | users 1 — 0..* auth_sessions | RESTRICT | yes |
| `bid_suspension_violations` | penalty_entry_id | `reputation_ledger` | reputation_ledger 1 — 0..* bid_suspension_violations | RESTRICT | no |
| `bid_suspension_violations` | suspension_id | `buyer_bid_suspensions` | buyer_bid_suspensions 1 — 0..* bid_suspension_violations | RESTRICT | no |
| `bids` | auction_id | `auctions` | auctions 1 — 0..* bids | RESTRICT | yes |
| `bids` | bidder_id | `users` | users 1 — 0..* bids | RESTRICT | yes |
| `buyer_bid_suspensions` | lifted_by_entry_id (nullable) | `reputation_ledger` | reputation_ledger 0..1 — 0..* buyer_bid_suspensions | RESTRICT | yes |
| `buyer_bid_suspensions` | triggering_entry_id | `reputation_ledger` | reputation_ledger 1 — 0..1 buyer_bid_suspensions | RESTRICT | yes |
| `buyer_bid_suspensions` | user_id | `users` | users 1 — 0..* buyer_bid_suspensions | RESTRICT | yes |
| `buyer_reputation` | user_id | `users` | users 1 — 0..1 buyer_reputation | RESTRICT | yes |
| `cart_items` | cart_id | `carts` | carts 1 — 0..* cart_items | RESTRICT | yes |
| `cart_items` | product_id | `products` | products 1 — 0..* cart_items | RESTRICT | yes |
| `carts` | user_id | `users` | users 1 — 0..1 carts | RESTRICT | yes |
| `case_evidence` | case_id | `order_cases` | order_cases 1 — 0..* case_evidence | RESTRICT | yes |
| `case_evidence` | added_by | `users` | users 1 — 0..* case_evidence | RESTRICT | yes |
| `case_notes` | case_id | `order_cases` | order_cases 1 — 0..* case_notes | RESTRICT | yes |
| `case_notes` | author_id (nullable) | `users` | users 0..1 — 0..* case_notes | RESTRICT | yes |
| `conversation_messages` | context_case_id (nullable) | `order_cases` | order_cases 0..1 — 0..* conversation_messages | RESTRICT | no |
| `conversation_messages` | context_order_id (nullable) | `orders` | orders 0..1 — 0..* conversation_messages | RESTRICT | no |
| `conversation_messages` | conversation_id | `conversations` | conversations 1 — 0..* conversation_messages | RESTRICT | no |
| `conversation_messages` | sender_id | `users` | users 1 — 0..* conversation_messages | RESTRICT | no |
| `conversation_reads` | conversation_id | `conversations` | conversations 1 — 0..* conversation_reads | RESTRICT | no |
| `conversation_reads` | user_id | `users` | users 1 — 0..* conversation_reads | RESTRICT | no |
| `conversations` | assigned_to (nullable) | `users` | users 0..1 — 0..* conversations | RESTRICT | no |
| `conversations` | buyer_id | `users` | users 1 — 0..* conversations | RESTRICT | no |
| `conversations` | case_id (nullable) | `order_cases` | order_cases 0..1 — 0..* conversations | RESTRICT | no |
| `conversations` | closed_by (nullable) | `users` | users 0..1 — 0..* conversations | RESTRICT | no |
| `conversations` | order_id (nullable) | `orders` | orders 0..1 — 0..* conversations | RESTRICT | no |
| `conversations` | seller_id (nullable) | `users` | users 0..1 — 0..* conversations | RESTRICT | no |
| `coupon_redemptions` | coupon_id | `coupons` | coupons 1 — 0..* coupon_redemptions | RESTRICT | no |
| `coupon_redemptions` | order_id | `orders` | orders 1 — 0..* coupon_redemptions | RESTRICT | no |
| `coupon_redemptions` | user_id | `users` | users 1 — 0..* coupon_redemptions | RESTRICT | no |
| `coupons` | category_id (nullable) | `categories` | categories 0..1 — 0..* coupons | RESTRICT | no |
| `coupons` | created_by (nullable) | `users` | users 0..1 — 0..* coupons | RESTRICT | no |
| `coupons` | product_id (nullable) | `products` | products 0..1 — 0..* coupons | RESTRICT | no |
| `coupons` | seller_id (nullable) | `users` | users 0..1 — 0..* coupons | RESTRICT | no |
| `coupons` | template_id (nullable) | `coupons` | coupons 0..1 — 0..* coupons | RESTRICT | no |
| `coupons` | user_id (nullable) | `users` | users 0..1 — 0..* coupons | RESTRICT | no |
| `delivery_addresses` | user_id | `users` | users 1 — 0..* delivery_addresses | RESTRICT | yes |
| `delivery_addresses` | ward_code, province_code | `admin_wards` | admin_wards 1 — 0..* delivery_addresses | RESTRICT | no |
| `dossier_appraisals` | claimed_by (nullable) | `users` | users 0..1 — 0..* dossier_appraisals | NO ACTION | no |
| `dossier_appraisals` | product_id | `products` | products 1 — 0..* dossier_appraisals | NO ACTION | no |
| `dossier_appraisals` | requested_by | `users` | users 1 — 0..* dossier_appraisals | NO ACTION | no |
| `inventory_movements` | product_id | `products` | products 1 — 0..* inventory_movements | RESTRICT | yes |
| `inventory_movements` | reservation_id (nullable) | `inventory_reservations` | inventory_reservations 0..1 — 0..* inventory_movements | RESTRICT | yes |
| `inventory_movements` | actor_id (nullable) | `users` | users 0..1 — 0..* inventory_movements | RESTRICT | yes |
| `inventory_reservations` | product_id | `products` | products 1 — 0..* inventory_reservations | RESTRICT | yes |
| `inventory_reservations` | order_item_id (nullable) | `order_items` | order_items 0..1 — 0..1 inventory_reservations | RESTRICT | yes |
| `inventory_reservations` | auction_id (nullable) | `auctions` | auctions 0..1 — 0..1 inventory_reservations | RESTRICT | yes |
| `invoices` | order_id | `orders` | orders 1 — 0..1 invoices | RESTRICT | yes |
| `mail_outbox` | announcement_id | `announcements` | announcements 1 — 0..* mail_outbox | RESTRICT | no |
| `mail_outbox` | user_id | `users` | users 1 — 0..* mail_outbox | RESTRICT | no |
| `media_files` | dossier_product_id (nullable) | `products` | products 0..1 — 0..* media_files | NO ACTION | no |
| `media_files` | owner_id | `users` | users 1 — 0..* media_files | RESTRICT | yes |
| `notifications` | user_id | `users` | users 1 — 0..* notifications | RESTRICT | yes |
| `order_cases` | order_id | `orders` | orders 1 — 0..* order_cases | RESTRICT | yes |
| `order_cases` | opened_by (nullable) | `users` | users 0..1 — 0..* order_cases | RESTRICT | yes |
| `order_cases` | assigned_to (nullable) | `users` | users 0..1 — 0..* order_cases | RESTRICT | yes |
| `order_cases` | decided_by (nullable) | `users` | users 0..1 — 0..* order_cases | RESTRICT | yes |
| `order_dossier_snapshots` | order_item_id | `order_items` | order_items 1 — 0..1 order_dossier_snapshots | NO ACTION | no |
| `order_evidence` | order_id | `orders` | orders 1 — 0..* order_evidence | RESTRICT | yes |
| `order_evidence` | uploader_id | `users` | users 1 — 0..* order_evidence | RESTRICT | yes |
| `order_items` | order_id | `orders` | orders 1 — 0..* order_items | RESTRICT | yes |
| `order_items` | product_id | `products` | products 1 — 0..* order_items | RESTRICT | yes |
| `order_reviews` | hidden_by (nullable) | `users` | users 0..1 — 0..* order_reviews | RESTRICT | no |
| `order_reviews` | order_id | `orders` | orders 1 — 0..* order_reviews | RESTRICT | no |
| `order_reviews` | order_id, product_id (nullable) | `order_items` | order_items 0..1 — 0..* order_reviews | RESTRICT | no |
| `orders` | delivery_address_id (nullable) | `delivery_addresses` | delivery_addresses 0..1 — 0..* orders | RESTRICT | yes |
| `orders` | buyer_id | `users` | users 1 — 0..* orders | RESTRICT | yes |
| `orders` | seller_id | `users` | users 1 — 0..* orders | RESTRICT | yes |
| `orders` | auction_id (nullable) | `auctions` | auctions 0..1 — 0..1 orders | RESTRICT | yes |
| `orders` | pickup_address_id, seller_id | `user_addresses` | user_addresses 1 — 0..* orders | RESTRICT | yes |
| `orders` | payment_review_resolved_by (nullable) | `users` | users 0..1 — 0..* orders | RESTRICT | yes |
| `password_reset_tokens` | user_id | `users` | users 1 — 0..* password_reset_tokens | RESTRICT | yes |
| `payable_holds` | order_id | `orders` | orders 1 — 0..* payable_holds | RESTRICT | yes |
| `payable_holds` | placed_by (nullable) | `users` | users 0..1 — 0..* payable_holds | RESTRICT | yes |
| `payable_holds` | released_by (nullable) | `users` | users 0..1 — 0..* payable_holds | RESTRICT | yes |
| `payment_events` | payment_id | `payments` | payments 1 — 0..* payment_events | RESTRICT | yes |
| `payment_events` | order_id | `orders` | orders 1 — 0..* payment_events | RESTRICT | yes |
| `payment_review_actions` | order_id | `orders` | orders 1 — 0..* payment_review_actions | RESTRICT | yes |
| `payment_review_actions` | actor_id (nullable) | `users` | users 0..1 — 0..* payment_review_actions | RESTRICT | yes |
| `payments` | order_id | `orders` | orders 1 — 0..* payments | RESTRICT | yes |
| `product_dossiers` | checked_by (nullable) | `users` | users 0..1 — 0..* product_dossiers | NO ACTION | no |
| `product_dossiers` | product_id | `products` | products 1 — 0..1 product_dossiers | NO ACTION | no |
| `products` | seller_id | `users` | users 1 — 0..* products | RESTRICT | yes |
| `products` | category_id | `categories` | categories 1 — 0..* products | RESTRICT | yes |
| `products` | moderated_by (nullable) | `users` | users 0..1 — 0..* products | RESTRICT | yes |
| `refund_manual_closures` | refund_id | `refunds` | refunds 1 — 0..1 refund_manual_closures | RESTRICT | no |
| `refund_manual_closures` | closed_by | `users` | users 1 — 0..* refund_manual_closures | NO ACTION | no |
| `refunds` | case_id (nullable) | `order_cases` | order_cases 0..1 — 0..* refunds | RESTRICT | yes |
| `refunds` | order_id | `orders` | orders 1 — 0..* refunds | RESTRICT | yes |
| `refunds` | payment_id | `payments` | payments 1 — 0..* refunds | RESTRICT | yes |
| `refunds` | payment_event_id (nullable) | `payment_events` | payment_events 0..1 — 0..* refunds | RESTRICT | yes |
| `refunds` | requested_by (nullable) | `users` | users 0..1 — 0..* refunds | RESTRICT | yes |
| `refunds` | approved_by (nullable) | `users` | users 0..1 — 0..* refunds | RESTRICT | yes |
| `reputation_ledger` | actor_id (nullable) | `users` | users 0..1 — 0..* reputation_ledger | RESTRICT | yes |
| `reputation_ledger` | order_id | `orders` | orders 1 — 0..* reputation_ledger | RESTRICT | yes |
| `reputation_ledger` | reverses_entry_id (nullable) | `reputation_ledger` | reputation_ledger 0..1 — 0..* reputation_ledger | RESTRICT | yes |
| `reputation_ledger` | user_id | `users` | users 1 — 0..* reputation_ledger | RESTRICT | yes |
| `role_permissions` | role_id | `roles` | roles 1 — 0..* role_permissions | RESTRICT | yes |
| `role_permissions` | permission_id | `permissions` | permissions 1 — 0..* role_permissions | RESTRICT | yes |
| `saved_search_publications` | product_id | `products` | products 1 — 0..1 saved_search_publications | CASCADE | no |
| `saved_searches` | buyer_id | `users` | users 1 — 0..* saved_searches | NO ACTION | no |
| `saved_searches` | category_id (nullable) | `categories` | categories 0..1 — 0..* saved_searches | NO ACTION | no |
| `seller_application_documents` | application_id | `seller_applications` | seller_applications 1 — 0..* seller_application_documents | RESTRICT | yes |
| `seller_applications` | user_id | `users` | users 1 — 0..* seller_applications | RESTRICT | yes |
| `seller_applications` | decided_by (nullable) | `users` | users 0..1 — 0..* seller_applications | RESTRICT | yes |
| `seller_event_slots` | event_id | `auction_events` | auction_events 1 — 0..* seller_event_slots | RESTRICT | no |
| `seller_event_slots` | seller_id | `users` | users 1 — 0..* seller_event_slots | RESTRICT | no |
| `seller_fund_ledger` | order_id (nullable) | `orders` | orders 0..1 — 0..* seller_fund_ledger | RESTRICT | yes |
| `seller_fund_ledger` | seller_id | `users` | users 1 — 0..* seller_fund_ledger | RESTRICT | yes |
| `seller_fund_ledger` | withdrawal_id (nullable) | `seller_withdrawals` | seller_withdrawals 0..1 — 0..* seller_fund_ledger | RESTRICT | yes |
| `seller_funds` | seller_id | `users` | users 1 — 0..1 seller_funds | RESTRICT | yes |
| `seller_package_payments` | seller_id | `users` | users 1 — 0..* seller_package_payments | RESTRICT | yes |
| `seller_packages` | seller_id | `users` | users 1 — 0..* seller_packages | RESTRICT | yes |
| `seller_payables` | order_id | `orders` | orders 1 — 0..1 seller_payables | RESTRICT | yes |
| `seller_payables` | seller_id | `users` | users 1 — 0..* seller_payables | RESTRICT | yes |
| `seller_payables` | paid_out_by (nullable) | `users` | users 0..1 — 0..* seller_payables | RESTRICT | yes |
| `seller_profiles` | verified_by (nullable) | `users` | users 0..1 — 0..* seller_profiles | RESTRICT | yes |
| `seller_profiles` | seller_id | `users` | users 1 — 0..1 seller_profiles | RESTRICT | yes |
| `seller_withdrawals` | seller_id | `users` | users 1 — 0..* seller_withdrawals | RESTRICT | yes |
| `shipments` | order_id | `orders` | orders 1 — 0..1 shipments | RESTRICT | yes |
| `shop_follows` | buyer_id | `users` | users 1 — 0..* shop_follows | RESTRICT | no |
| `shop_follows` | seller_id | `users` | users 1 — 0..* shop_follows | RESTRICT | no |
| `user_addresses` | user_id | `users` | users 1 — 0..* user_addresses | RESTRICT | yes |
| `user_addresses` | ward_code, province_code (nullable) | `admin_wards` | admin_wards 0..1 — 0..* user_addresses | NO ACTION | no |
| `user_consents` | user_id | `users` | users 1 — 0..* user_consents | RESTRICT | no |
| `user_identities` | user_id | `users` | users 1 — 0..* user_identities | RESTRICT | yes |
| `users` | role_id | `roles` | roles 1 — 0..* users | RESTRICT | yes |
| `vnpay_refund_requests` | refund_id | `refunds` | refunds 1 — 0..1 vnpay_refund_requests | RESTRICT | yes |
| `wallet_bank_accounts` | user_id | `users` | users 1 — 0..* wallet_bank_accounts | RESTRICT | yes |
| `wallet_ledger` | actor_id (nullable) | `users` | users 0..1 — 0..* wallet_ledger | RESTRICT | yes |
| `wallet_ledger` | payment_id (nullable) | `payments` | payments 0..1 — 0..* wallet_ledger | RESTRICT | yes |
| `wallet_ledger` | refund_id (nullable) | `refunds` | refunds 0..1 — 0..* wallet_ledger | RESTRICT | yes |
| `wallet_ledger` | topup_id (nullable) | `wallet_topups` | wallet_topups 0..1 — 0..* wallet_ledger | RESTRICT | yes |
| `wallet_ledger` | wallet_id | `wallets` | wallets 1 — 0..* wallet_ledger | RESTRICT | yes |
| `wallet_ledger` | withdrawal_id (nullable) | `wallet_withdrawals` | wallet_withdrawals 0..1 — 0..* wallet_ledger | RESTRICT | yes |
| `wallet_topups` | user_id | `users` | users 1 — 0..* wallet_topups | RESTRICT | yes |
| `wallet_topups` | wallet_id | `wallets` | wallets 1 — 0..* wallet_topups | RESTRICT | yes |
| `wallet_withdrawals` | account_id | `wallet_bank_accounts` | wallet_bank_accounts 1 — 0..* wallet_withdrawals | RESTRICT | yes |
| `wallet_withdrawals` | user_id | `users` | users 1 — 0..* wallet_withdrawals | RESTRICT | yes |
| `wallet_withdrawals` | wallet_id | `wallets` | wallets 1 — 0..* wallet_withdrawals | RESTRICT | yes |
| `wallets` | user_id | `users` | users 1 — 0..1 wallets | RESTRICT | yes |
| `wishlist_items` | product_id | `products` | products 1 — 0..* wishlist_items | RESTRICT | no |
| `wishlist_items` | user_id | `users` | users 1 — 0..* wishlist_items | RESTRICT | no |

## What this diagram does NOT show

- **Triggers and functions** enforce most business invariants (balance = ledger, append-only history, one role per account, permission checks, stock arithmetic); they are listed by name in [data-dictionary.md](data-dictionary.md) but not drawn.
- **Partial unique indexes** (unique only for some rows, e.g. one open auction per product, generated SKUs) are listed in the dictionary; they are not treated as one-to-one here.
- **Business rules that live in the services** (who may call what, the order/payment state machines, idempotency) are in `docs/`, not in the schema.
