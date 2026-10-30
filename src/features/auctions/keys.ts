export const auctionKeys = {
  list: ['auctions'] as const,
  rooms: ['auction'] as const,
  detail: (id: string) => ['auction', id] as const,
  seller: ['seller-auctions'] as const,
  candidates: ['auction-candidates'] as const,
  events: ['auction-events'] as const,
  quota: ['auction-quota'] as const,
};
