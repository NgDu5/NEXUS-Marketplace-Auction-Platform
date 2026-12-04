import { queryOptions } from '@tanstack/react-query';
import { api } from '../../shared/api/client';
import type { Reputation } from './types';

export const reputationKeys = { mine: ['reputation'] as const };

export const reputationQuery = (enabled = true) => queryOptions({ queryKey: reputationKeys.mine, queryFn: () => api<Reputation>('/me/reputation'), enabled, refetchInterval: 60000 });
