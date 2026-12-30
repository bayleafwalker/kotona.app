// The clock represents 60, 90 and 120 arrivals/s exactly. Display frames
// sample the event model and never determine when an attempt can start.
export const TICKS_PER_SECOND = 3600;
export const SAMPLE_MS = 100;
export const WORKERS = 5;

const SERVICE = TICKS_PER_SECOND / 20;
const RETRY_DELAY = TICKS_PER_SECOND / 2;
const SAMPLE = (TICKS_PER_SECOND * SAMPLE_MS) / 1000;
const COMPLETE = 0;
const ARRIVE = 1;
const REJOIN = 2;

/**
 * @typedef {[arrived: number, waiting: number, busy: number, delayed: number,
 *   done: number, dead: number, ageMs: number, mask: number]} QueueSample
 * @typedef {{samples: QueueSample[], history: [number, string][],
 *   tried: number, finish: number}} QueueTrace
 */

/**
 * Admit ten seconds of traffic, then drain. When bad is 1, every tenth
 * message always fails. The attempt limit includes the original attempt.
 * The sample mask records routes used since the previous sample, with bits
 * for arrival (1), dispatch (2), success (4), dead letter (8) and retry (16).
 * History follows message 10. Its timestamps and finish are in integer ticks.
 *
 * @param {{rate: number, bad: number, limit: number}} rules
 * @returns {QueueTrace}
 */
export function simulate({ rate, bad, limit }) {
  if (
    ![60, 90, 120].includes(rate) ||
    ![0, 1].includes(bad) ||
    ![1, 2, 3].includes(limit)
  ) {
    throw new RangeError("Unsupported queue study rules");
  }
  const events = new Map();
  const queue = [];
  const history = [];
  const samples = [];
  let arrived = 0;
  let busy = 0;
  let delayed = 0;
  let done = 0;
  let dead = 0;
  let tried = 0;
  let finish = 0;
  let mask = 0;

  function schedule(tick, kind, message) {
    if (!events.has(tick)) events.set(tick, [[], [], []]);
    events.get(tick)[kind].push(message);
  }

  for (let id = 1; id <= rate * 10; id++) {
    const born = ((id - 1) * TICKS_PER_SECOND) / rate;
    schedule(born, ARRIVE, {
      id,
      born,
      attempts: 0,
      invalid: bad === 1 && id % 10 === 0,
    });
  }

  function log(tick, message, description) {
    if (message.id === 10) history.push([tick, description]);
  }

  function dispatch(tick) {
    while (busy < WORKERS && queue.length) {
      const message = queue.shift();
      busy++;
      tried++;
      message.attempts++;
      mask |= 2;
      log(tick, message, `Attempt ${message.attempts} starts`);
      schedule(tick + SERVICE, COMPLETE, message);
    }
  }

  function processEvent(tick, kind, message) {
    if (kind === COMPLETE) {
      busy--;
      finish = tick;
      if (!message.invalid) {
        done++;
        mask |= 4;
        log(tick, message, "Acknowledged");
      } else if (message.attempts === limit) {
        dead++;
        mask |= 8;
        log(tick, message, "Failed → dead letter");
      } else {
        delayed++;
        mask |= 16;
        log(tick, message, "Failed → retry delay");
        schedule(tick + RETRY_DELAY, REJOIN, message);
      }
    } else {
      if (kind === ARRIVE) {
        arrived++;
        mask |= 1;
        log(tick, message, "Arrived");
      } else {
        delayed--;
        mask |= 16;
        log(tick, message, "Rejoined FIFO");
      }
      queue.push(message);
    }
    dispatch(tick);
  }

  for (let tick = 0; tick <= 17 * TICKS_PER_SECOND; tick++) {
    const bucket = events.get(tick);
    if (bucket) {
      // Complete, then admit new arrivals, then rejoin retries at the tail.
      for (const [kind, messages] of bucket.entries()) {
        for (const message of messages) processEvent(tick, kind, message);
      }
      events.delete(tick);
    }
    if (tick % SAMPLE !== 0) continue;
    if (arrived !== queue.length + busy + delayed + done + dead) {
      throw new Error("Message imbalance");
    }
    // Measure the head of the FIFO from original arrival, including retry time.
    const ageMs = queue.length
      ? Math.round(((tick - queue[0].born) * 1000) / TICKS_PER_SECOND)
      : 0;
    samples.push([
      arrived,
      queue.length,
      busy,
      delayed,
      done,
      dead,
      ageMs,
      mask,
    ]);
    mask = 0;
  }

  const invalid = bad ? rate : 0;
  if (
    arrived !== rate * 10 ||
    arrived !== done + dead ||
    dead !== invalid ||
    tried !== arrived + invalid * (limit - 1)
  ) {
    throw new Error("Queue failed to drain as expected");
  }
  return { samples, history, tried, finish };
}
