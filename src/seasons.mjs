const HOUR = 3_600_000;

const londonHour = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  hour: "2-digit",
  hourCycle: "h23",
});

const londonMidnight = (year, month, day) => {
  const utc = Date.UTC(year, month - 1, day);
  return utc - Number(londonHour.format(utc)) * HOUR;
};

export const themes = {
  christmas: {
    stylesheet: "/themes/christmas/1/theme.css",
    color: "#0a1f18",
    window: (year) => [londonMidnight(year, 12, 1), londonMidnight(year + 1, 1, 7)],
  },
};

export const seasonAt = (now) => {
  const year = new Date(now).getUTCFullYear();
  const windows = Object.values(themes).flatMap((theme) =>
    [year - 1, year, year + 1].map((y) => [theme, ...theme.window(y)]),
  );
  const [theme = null] = windows.find(([, start, end]) => start <= now && now < end) ?? [];
  const changesAt = Math.min(...windows.flatMap(([, start, end]) => [start, end]).filter((t) => t > now));
  return { theme, changesAt };
};
