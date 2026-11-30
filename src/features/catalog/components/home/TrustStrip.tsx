import type { CSSProperties } from 'react';
import { Icon } from '../../../../shared/ui/Icon';
import { BotanicalDivider } from './Botanical';
import { useScrollReveal } from '../../../../shared/hooks/useScrollReveal';

/**
 * The closing trust strip.
 *
 * Each line restates a capability the platform actually implements (seller verification, moderation
 * and appraisal dossiers, the escrow-style payment and payout-hold flow, and the support inbox), so
 * the promises match the product rather than marketing copy.
 */
const ITEMS = [
  { icon: 'verified_user', title: 'Xác thực sản phẩm', note: 'Hồ sơ được kiểm duyệt trước khi lên sàn' },
  { icon: 'description', title: 'Minh bạch nguồn gốc', note: 'Giấy tờ và giám định lưu trong hồ sơ hiện vật' },
  { icon: 'lock', title: 'Giao dịch an toàn', note: 'Thanh toán giữ lại đến khi giao hàng hoàn tất' },
  { icon: 'support_agent', title: 'Hỗ trợ chuyên nghiệp', note: 'Đội ngũ đồng hành trong suốt phiên' },
];

export function TrustStrip() {
  const { ref, shown } = useScrollReveal<HTMLElement>();

  return (
    <section
      ref={ref}
      data-shown={shown}
      className="nx-reveal relative w-full"
      style={{ '--reveal-delay': '160ms' } as CSSProperties}
      aria-label="Cam kết của Nexus"
    >
      <BotanicalDivider className="mb-4" />
      <ul className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-y-5 lg:grid-cols-4 lg:divide-x lg:divide-white/[0.08]">
        {ITEMS.map((item) => (
          <li key={item.title} className="flex items-start gap-3 lg:px-6 lg:first:pl-0 lg:last:pr-0">
            <span className="mt-px flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#c3a47b]/25 bg-[#c3a47b]/[0.07] text-[#c3a47b]">
              <Icon name={item.icon} className="text-[17px]" />
            </span>
            <div className="min-w-0">
              <p className="text-[12px] font-medium leading-snug text-[#f2f3ef]/90">{item.title}</p>
              <p className="mt-1 text-[10.5px] leading-[1.55] text-white/42">{item.note}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
