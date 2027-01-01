// Times are minutes after 17:00 in a fictional exercise. The painting's
// sample clock can stop or loop without advancing or reviving any message.
export function receiver(events, minute) {
  let grid = true;
  let backup = false;
  let link = true;
  let radio = true;
  let call = false;
  let until = 0;
  let last = null;

  for (const event of events) {
    if (event.at > minute) break;
    switch (event.type) {
      case "invite":
        if (link && (grid || backup)) until = event.at + event.duration;
        break;
      case "answer":
        call = link && event.at < until && (grid || backup);
        until = 0;
        break;
      case "outage":
        grid = false;
        link = false;
        call = false;
        until = 0;
        break;
      case "backup":
        backup = true;
        break;
      case "reception":
        radio = event.available;
        break;
      case "bulletin":
        if ((grid || backup) && radio) last = event;
        break;
    }
  }

  const power = grid ? "mains" : backup ? "backup" : "off";
  const family = !link
    ? "offline"
    : call
      ? "connected"
      : minute < until
        ? "invited"
        : "idle";
  return {
    power,
    family,
    reception: power !== "off" && radio,
    bulletin: last?.text ?? null,
    received: last?.at ?? null,
  };
}
