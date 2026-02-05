import { addMinutes, format, parse, isAfter, isBefore, parseISO } from 'date-fns';
import { SLOT_INTERVAL_MINUTES } from '../config/constants';

export interface TimeSlot {
  time: string; // "HH:mm"
  available: boolean;
}

export interface BookedBlock {
  startsAt: Date;
  endsAt: Date;
}

/**
 * Generate all possible slots for a given day and schedule,
 * marking unavailable those that conflict with booked appointments.
 */
export function generateSlots(
  dateStr: string,       // "YYYY-MM-DD"
  startTime: string,     // "HH:mm"
  endTime: string,       // "HH:mm"
  durationMinutes: number,
  bookedBlocks: BookedBlock[]
): TimeSlot[] {
  const baseDate = parseISO(dateStr);
  const dayStart = parse(startTime, 'HH:mm', baseDate);
  const dayEnd = parse(endTime, 'HH:mm', baseDate);

  const slots: TimeSlot[] = [];
  let current = dayStart;

  while (isBefore(current, dayEnd)) {
    const slotEnd = addMinutes(current, durationMinutes);

    // Slot must end before or at day end
    if (isAfter(slotEnd, dayEnd)) break;

    const isAvailable = !bookedBlocks.some((block) => {
      // Overlap check: slot overlaps if not (slotEnd <= block.start OR slot.start >= block.end)
      return !(
        !isAfter(slotEnd, block.startsAt) ||
        !isBefore(current, block.endsAt)
      );
    });

    slots.push({
      time: format(current, 'HH:mm'),
      available: isAvailable,
    });

    current = addMinutes(current, SLOT_INTERVAL_MINUTES);
  }

  return slots;
}

/**
 * Get the slot keys needed to lock for a given start time and service duration.
 * Returns array of "HHMM" strings for each 15-min slot occupied.
 */
export function getSlotKeys(
  dateStr: string,
  startTime: string,     // "HH:mm"
  durationMinutes: number
): string[] {
  const baseDate = parseISO(dateStr);
  const start = parse(startTime, 'HH:mm', baseDate);
  const keys: string[] = [];

  let current = start;
  const end = addMinutes(start, durationMinutes);

  while (isBefore(current, end)) {
    keys.push(format(current, 'HHmm'));
    current = addMinutes(current, SLOT_INTERVAL_MINUTES);
  }

  return keys;
}
