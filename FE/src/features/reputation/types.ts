export interface ReputationEntry {
  id: string; entry_type: 'NO_PAYMENT_PENALTY' | 'PENALTY_REVERSAL'; order_id: string | null; reverses_entry_id: string | null; points: number; score_before: number; score_after: number;
  reason: string | null; actor_id: string | null; created_at: string;
}

export interface Suspension { id: string; starts_at: string; blocked_until: string; reason: string | null; lifted_at: string | null; lift_reason: string | null; active: boolean }

export interface Reputation {
  user_id: string; score: number; max_score: number; penalty_points: number; entries: ReputationEntry[]; suspension: Suspension | null; suspensions: Suspension[]; server_time: string;
}
