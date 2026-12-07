export type PlayerHoursSnapshot = {
  uid: string;
  hours: number;
  checkedAt: string;
  source: string;
};

export interface PlayerHoursProvider {
  /**
   * Returns the latest hours value for a Standoff 2 UID.
   * Implementations must use a data source and access method approved by that source.
   */
  getPlayerHours(uid: string): Promise<PlayerHoursSnapshot | null>;
}

export function validatePlayerHoursSnapshot(
  value: PlayerHoursSnapshot,
  expectedUid: string
): PlayerHoursSnapshot {
  if (value.uid !== expectedUid) {
    throw new Error("Hours provider returned a different player UID.");
  }
  if (!Number.isFinite(value.hours) || value.hours < 0 || value.hours > 100000) {
    throw new Error("Hours provider returned an invalid hours value.");
  }
  const checkedAt = new Date(value.checkedAt);
  if (Number.isNaN(checkedAt.getTime())) {
    throw new Error("Hours provider returned an invalid checkedAt timestamp.");
  }
  if (!value.source.trim()) {
    throw new Error("Hours provider must identify its data source.");
  }
  return { ...value, checkedAt: checkedAt.toISOString() };
}
