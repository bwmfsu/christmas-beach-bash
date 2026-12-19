export const beachRoadY = 1350;
export const beachRoadEnd = 1780;
export const roadCap = 56;
const stoppingRoom = 32;

export function roadLimits(columns: number[], rows: number[]) {
  return {
    left: columns[0] - roadCap,
    right: columns[columns.length - 1] + roadCap,
    top: rows[0] - roadCap,
    bottom: beachRoadY + roadCap,
  };
}

export function canDriveAt(x: number, y: number, columns: number[], rows: number[]) {
  const { left, right, top, bottom } = roadLimits(columns, rows);
  const inVerticalLane = y >= top + stoppingRoom && y <= bottom - stoppingRoom
    && columns.some(column => Math.abs(x - column) < 34);
  const inTownLane = x >= left + stoppingRoom && x <= right - stoppingRoom
    && rows.some(row => Math.abs(y - row) < 34);
  const inBeachLane = x >= left + stoppingRoom && x <= beachRoadEnd - stoppingRoom
    && Math.abs(y - beachRoadY) < 34;
  const atSandcastle = x > 1640 && x < 1760 && y > 1220 && y < beachRoadY;
  return inVerticalLane || inTownLane || inBeachLane || atSandcastle;
}
