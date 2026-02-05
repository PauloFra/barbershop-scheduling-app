import { getRedis } from '../../config/redis';
import { getSlotKeys } from '../../utils/timeSlots';
import { SLOT_LOCK_TTL_SECONDS } from '../../config/constants';

// Lua script for atomic multi-slot lock
const MULTI_LOCK_SCRIPT = `
local keys = KEYS
local userId = ARGV[1]
local ttl = tonumber(ARGV[2])
for i = 1, #keys do
  if redis.call('EXISTS', keys[i]) == 1 then
    return 0
  end
end
for i = 1, #keys do
  redis.call('SET', keys[i], userId, 'EX', ttl)
end
return 1
`;

export async function acquireSlotLock(
  barberId: string,
  dateStr: string,
  time: string,
  durationMinutes: number,
  userId: string
): Promise<boolean> {
  const redis = getRedis();
  const slotKeys = getSlotKeys(dateStr, time, durationMinutes);
  const redisKeys = slotKeys.map((slot) => `slot_lock:${barberId}:${dateStr}:${slot}`);

  const result = await redis.eval(
    MULTI_LOCK_SCRIPT,
    redisKeys.length,
    ...redisKeys,
    userId,
    SLOT_LOCK_TTL_SECONDS.toString()
  );

  return result === 1;
}

export async function releaseSlotLock(
  barberId: string,
  dateStr: string,
  time: string,
  durationMinutes: number
): Promise<void> {
  const redis = getRedis();
  const slotKeys = getSlotKeys(dateStr, time, durationMinutes);
  const redisKeys = slotKeys.map((slot) => `slot_lock:${barberId}:${dateStr}:${slot}`);
  if (redisKeys.length > 0) {
    await redis.del(...redisKeys);
  }
}

export async function invalidateSlotsCache(barberId: string, dateStr: string): Promise<void> {
  const redis = getRedis();
  const pattern = `slots_cache:${barberId}:${dateStr}:*`;
  const keys = await redis.keys(pattern);
  if (keys.length > 0) {
    await redis.del(...keys);
  }
}
