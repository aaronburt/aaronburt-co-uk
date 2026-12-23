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

const days = (from, to) => (year) => [londonMidnight(year, ...from), londonMidnight(year, ...to)];

const easterSunday = (year) => {
  const golden = year % 19;
  const century = Math.floor(year / 100);
  const rest = year % 100;
  const epact = (19 * golden + century - Math.floor(century / 4) - Math.floor((8 * century + 13) / 25) + 15) % 30;
  const weekday = (32 + 2 * (century % 4) + 2 * Math.floor(rest / 4) - epact - (rest % 4)) % 7;
  const shift = Math.floor((golden + 11 * epact + 22 * weekday) / 451);
  const marchDay = epact + weekday - 7 * shift + 22;
  return Date.UTC(year, 2, marchDay);
};

const easterWeekend = (year) => {
  const sunday = new Date(easterSunday(year));
  const month = sunday.getUTCMonth() + 1;
  const day = sunday.getUTCDate();
  return [londonMidnight(year, month, day - 2), londonMidnight(year, month, day + 2)];
};

const stylesheet = (name) => `/themes/${name}/1/theme.css`;
const christmasColors = { light: "#0a1f18", dark: "#0a1f18" };

export const themes = {
  newyear: {
    stylesheets: [stylesheet("christmas"), stylesheet("newyear")],
    colors: christmasColors,
    window: (year) => [londonMidnight(year, 12, 31), londonMidnight(year + 1, 1, 2)],
  },
  christmas: {
    stylesheets: [stylesheet("christmas")],
    colors: christmasColors,
    window: (year) => [londonMidnight(year, 12, 1), londonMidnight(year + 1, 1, 7)],
  },
  easter: {
    stylesheets: [stylesheet("easter")],
    colors: { light: "#cfe6ff", dark: "#1b1838" },
    window: easterWeekend,
  },
  summer: {
    stylesheets: [stylesheet("summer")],
    colors: { light: "#ffe9c2", dark: "#151a3a" },
    window: days([6, 21], [9, 1]),
  },
  halloween: {
    stylesheets: [stylesheet("halloween")],
    colors: { light: "#10081f", dark: "#10081f" },
    window: days([10, 24], [11, 1]),
  },
  bonfire: {
    stylesheets: [stylesheet("bonfire")],
    colors: { light: "#04050f", dark: "#04050f" },
    window: days([11, 3], [11, 6]),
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
