import { getProfileStats } from '../api/profile.api';
import { useRequest } from './useRequest';

export function useProfileStats() {
  return useRequest(getProfileStats);
}
