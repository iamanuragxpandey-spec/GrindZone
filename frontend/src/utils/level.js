export const XP_PER_LEVEL = 100;

// Every 100 XP is one level. "into" is the XP earned inside the current level.
export function getLevel(xp = 0) {
  return {
    level: Math.floor(xp / XP_PER_LEVEL) + 1,
    into: xp % XP_PER_LEVEL,
    needed: XP_PER_LEVEL,
  };
}