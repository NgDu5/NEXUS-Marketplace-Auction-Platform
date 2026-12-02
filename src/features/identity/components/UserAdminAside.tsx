import type { AuditEntry } from '../../operations/types';
import { relativeTime, time } from '../../../shared/lib/format';
import { AUDIT_AREAS, actionLabels, auditAreaOf, labels } from '../../../shared/lib/labels';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

interface AreaVisual {
  icon: string;
  label: string;
  iconBox: string;
  badge: string;
}

const AREA_NAME = Object.fromEntries(AUDIT_AREAS.map(([key, name]) => [key, name])) as Record<string, string>;

const DEFAULT_VISUAL: AreaVisual = {
  icon: 'history',
  label: 'Hệ thống',
  iconBox: 'border-[#D4B483]/25 bg-[#D4B483]/10 text-[#D4B483]',
  badge: 'border-white/15 bg-white/[0.06] text-on-surface-variant',
};

const AREA_VISUALS: Record<string, Omit<AreaVisual, 'label'>> = {
  accounts: {
    icon: 'manage_accounts',
    iconBox: 'border-[#D4B483]/30 bg-[#D4B483]/12 text-[#D4B483]',
    badge: 'border-[#D4B483]/35 bg-[#D4B483]/14 text-[#DBC39C]',
  },
  orders: {
    icon: 'local_shipping',
    iconBox: 'border-[#7DA88F]/30 bg-[#7DA88F]/12 text-[#7DA88F]',
    badge: 'border-[#7DA88F]/35 bg-[#7DA88F]/14 text-[#A7D3B8]',
  },
  auctions: {
    icon: 'gavel',
    iconBox: 'border-[#D4B483]/30 bg-[#D4B483]/12 text-[#D4B483]',
    badge: 'border-[#D4B483]/35 bg-[#D4B483]/14 text-[#DBC39C]',
  },
  products: {
    icon: 'inventory_2',
    iconBox: 'border-[#7DA88F]/30 bg-[#7DA88F]/12 text-[#7DA88F]',
    badge: 'border-[#7DA88F]/35 bg-[#7DA88F]/14 text-[#A7D3B8]',
  },
  inventory: {
    icon: 'warehouse',
    iconBox: 'border-white/15 bg-white/[0.06] text-on-surface-variant',
    badge: 'border-white/15 bg-white/[0.06] text-on-surface-variant',
  },
  cases: {
    icon: 'support_agent',
    iconBox: 'border-[#E0644F]/35 bg-[#E0644F]/12 text-[#F7BDB2]',
    badge: 'border-[#E0644F]/40 bg-[#E0644F]/15 text-[#F7BDB2]',
  },
  support: {
    icon: 'chat',
    iconBox: 'border-[#7DA88F]/30 bg-[#7DA88F]/12 text-[#7DA88F]',
    badge: 'border-[#7DA88F]/35 bg-[#7DA88F]/14 text-[#A7D3B8]',
  },
  coupons: {
    icon: 'local_offer',
    iconBox: 'border-[#D4B483]/30 bg-[#D4B483]/12 text-[#D4B483]',
    badge: 'border-[#D4B483]/35 bg-[#D4B483]/14 text-[#DBC39C]',
  },
  money: {
    icon: 'payments',
    iconBox: 'border-[#D4B483]/30 bg-[#D4B483]/12 text-[#D4B483]',
    badge: 'border-[#D4B483]/35 bg-[#D4B483]/14 text-[#DBC39C]',
  },
};

function visualFor(action: string): AreaVisual {
  const area = auditAreaOf(action);
  const style = AREA_VISUALS[area];
  if (!style) return DEFAULT_VISUAL;
  return { ...style, label: AREA_NAME[area] ?? DEFAULT_VISUAL.label };
}

const actorLabel = (entry: AuditEntry) =>
  entry.actor_kind === 'SYSTEM'
    ? 'Hệ thống'
    : entry.actor_name ?? (entry.actor_id ? 'Mã …' + entry.actor_id.slice(-8) : 'Quản trị');

const stateLabel = (state: string | null) => (state ? (labels[state] ?? state) : '—');

/** Displays the 3 most recent audit activities on the user-admin page with a direct button to the full audit log. */
export function UserAdminAside({
  canAudit,
  recent,
  loading = false,
  error = null,
  onRetry,
}: {
  canAudit: boolean;
  recent: readonly AuditEntry[];
  loading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
}) {
  const items = recent.slice(0, 3);

  return (
    <section
      className="mt-6 w-full rounded-2xl border border-[#D4B483]/18 bg-[#141A17]/88 p-5 sm:p-6 backdrop-blur-xl shadow-[0_18px_46px_rgba(4,8,6,0.45),inset_0_1px_0_rgba(255,248,232,0.06)]"
      aria-label="Nhật ký hoạt động gần đây"
      data-testid="user-admin-recent-audit"
    >
      <div className="flex flex-col gap-4 border-b border-[#D4B483]/12 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D4B483]/25 bg-[#D4B483]/10 text-[#D4B483]">
            <Icon name="history" className="text-[20px]" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-headline-sm text-headline-sm text-[#F4F5F1]">Nhật ký hoạt động gần đây</h2>
              {canAudit && items.length > 0 && (
                <span className="inline-flex items-center rounded-full border border-[#D4B483]/30 bg-[#D4B483]/12 px-2.5 py-0.5 font-label-sm text-label-sm text-[#DBC39C]">
                  {items.length} gần nhất
                </span>
              )}
            </div>
            <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">
              Hiển thị 3 hoạt động kiểm toán mới nhất trên hệ thống · Giờ Việt Nam
            </p>
          </div>
        </div>

        {canAudit && (
          <Link
            to="admin/audit"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#D4B483]/35 bg-[#D4B483]/12 px-4 font-label-md text-label-md font-medium text-[#DBC39C] transition-all hover:border-[#D4B483]/70 hover:bg-[#D4B483]/22 hover:text-[#F4F5F1]"
          >
            <Icon name="receipt_long" className="text-[17px]" />
            <span>Xem toàn bộ nhật ký</span>
            <Icon name="arrow_forward" className="text-[16px]" />
          </Link>
        )}
      </div>

      {!canAudit ? (
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-[#0B0F0D]/45 px-4 py-3.5 text-on-surface-variant font-body-sm text-body-sm">
          <Icon name="lock" className="shrink-0 text-[18px] text-[#D4B483]/80" />
          <p>Cần quyền AUDIT_LOG.VIEW để xem nhật ký hoạt động.</p>
        </div>
      ) : loading && items.length === 0 ? (
        <div role="status" className="mt-4 flex items-center justify-center gap-2.5 py-8 text-on-surface-variant font-body-sm text-body-sm">
          <span className="h-4 w-4 rounded-full border-2 border-[#D4B483] border-t-transparent animate-spin" />
          <span>Đang tải 3 hoạt động gần nhất…</span>
        </div>
      ) : error && items.length === 0 ? (
        <div className="mt-4 space-y-3">
          <ErrorMessage error={error} />
          {onRetry && (
            <button type="button" onClick={onRetry} className="nx-btn-secondary h-10 px-4">
              Tải lại nhật ký
            </button>
          )}
        </div>
      ) : items.length > 0 ? (
        <ul className="mt-4 flex flex-col gap-2.5">
          {items.map((entry) => {
            const visual = visualFor(entry.action);
            const summary = entry.details && entry.details !== entry.reason ? entry.details : entry.reason;
            return (
              <li
                key={entry.id}
                className="rounded-xl border border-white/10 bg-[#0B0F0D]/55 px-4 py-3.5 transition-colors hover:border-[#D4B483]/28 hover:bg-[#19201C]/80"
              >
                <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between md:gap-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${visual.iconBox}`}>
                      <Icon name={visual.icon} className="text-[18px]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-label-lg text-label-lg text-[#F4F5F1]">
                          {actionLabels[entry.action] ?? entry.action}
                        </span>
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${visual.badge}`}>
                          {visual.label}
                        </span>
                        {entry.order_number && (
                          <span className="inline-flex items-center rounded-full border border-white/12 bg-white/[0.05] px-2 py-0.5 font-mono text-[11px] text-on-surface-variant">
                            #{entry.order_number}
                          </span>
                        )}
                        {(entry.old_state || entry.new_state) && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-surface-container px-2.5 py-0.5 text-[11px] text-on-surface-variant">
                            <span>{stateLabel(entry.old_state)}</span>
                            <Icon name="arrow_right_alt" className="text-[14px] text-[#D4B483]" />
                            <span className="font-medium text-[#F4F5F1]">{stateLabel(entry.new_state)}</span>
                          </span>
                        )}
                      </div>
                      {summary && (
                        <p className="mt-1 font-body-sm text-body-sm text-on-surface-variant break-words">
                          {summary}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 pl-12 text-[12px] md:flex-col md:items-end md:pl-0 md:text-right">
                    <span className="inline-flex items-center gap-1.5 text-on-surface-variant">
                      <Icon
                        name={entry.actor_kind === 'SYSTEM' ? 'smart_toy' : 'person'}
                        className="text-[14px] text-[#D4B483]/80"
                      />
                      <span>{actorLabel(entry)}</span>
                    </span>
                    <time
                      dateTime={entry.occurred_at}
                      title={time(entry.occurred_at)}
                      className="font-mono text-[11.5px] tabular-nums text-outline"
                    >
                      {relativeTime(entry.occurred_at)} · {time(entry.occurred_at)}
                    </time>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-4 flex flex-col items-center gap-2 rounded-xl border border-dashed border-white/12 bg-[#0B0F0D]/40 px-4 py-8 text-center">
          <Icon name="history" className="text-[28px] text-outline" />
          <p className="font-body-md text-body-md text-on-surface">Chưa có hoạt động nào được ghi nhận.</p>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Các thao tác đổi vai trò, khóa tài khoản và biến động hệ thống mới nhất sẽ hiển thị tại đây.
          </p>
        </div>
      )}
    </section>
  );
}
