'use client';

import { useQuery } from '@tanstack/react-query';
import { getHome } from '../api';

export const homeKeys = {
  all: ['home'] as const,
};

export function useHome() {
  return useQuery({ queryKey: homeKeys.all, queryFn: getHome });
}
