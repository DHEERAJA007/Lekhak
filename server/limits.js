export function makeLimiter({ limit, windowMs }) {
  const recent = new Map();
  return function allowed(who, now = Date.now()) {
    const times = (recent.get(who) || []).filter((at) => now - at < windowMs);
    if (times.length >= limit) {
      recent.set(who, times);
      return false;
    }
    times.push(now);
    recent.delete(who);
    recent.set(who, times);
    if (recent.size > 10000) recent.delete(recent.keys().next().value);
    return true;
  };
}

const MINUTE = 60 * 1000;

export const limits = {
  text: makeLimiter({ limit: 120, windowMs: MINUTE }),
  photo: makeLimiter({ limit: 20, windowMs: MINUTE }),
  letters: makeLimiter({ limit: 300, windowMs: 60 * MINUTE }),
};
