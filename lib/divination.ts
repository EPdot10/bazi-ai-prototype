// Cast-time calendars for Six Yao and Xiao Liu Ren. Server only (uses lunar-javascript).
import { Solar } from 'lunar-javascript';

import { deriveCoinReading, type CoinLine } from '@/lib/iching';
import { liuRenSteps } from '@/lib/xiaoliuren';

export function localClock(castAt: string, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone,
    calendar: 'gregory',
    numberingSystem: 'latn',
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(new Date(castAt));
  const part = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: part('year'), month: part('month'), day: part('day'), hour: part('hour'), minute: part('minute') };
}

function lunarAt(castAt: string, timeZone: string) {
  const c = localClock(castAt, timeZone);
  return { clock: c, lunar: Solar.fromYmdHms(c.year, c.month, c.day, c.hour, c.minute, 0).getLunar() };
}

export function castCalendar(castAt: string, timeZone: string) {
  const { clock, lunar } = lunarAt(castAt, timeZone);
  const month = lunar.getMonthInGanZhiExact();
  return {
    local: `${clock.year}-${String(clock.month).padStart(2, '0')}-${String(clock.day).padStart(2, '0')} ${String(clock.hour).padStart(2, '0')}:${String(clock.minute).padStart(2, '0')}`,
    yearGanZhi: lunar.getYearInGanZhiByLiChun(),
    monthGanZhi: month,
    monthBranch: month[1],
    dayGanZhi: lunar.getDayInGanZhi(),
    hourBranch: lunar.getTimeZhi(),
    xunKong: lunar.getDayXunKong(),
    lunarDate: `${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
    lunarMonth: Math.abs(lunar.getMonth()),
    lunarDay: lunar.getDay(),
  };
}

export type LiuyaoCast = ReturnType<typeof liuyaoCast>;

export function liuyaoCast(throws: number[], castAt: string, timeZone: string) {
  const reading = deriveCoinReading(throws as CoinLine[], { castAt, timeZone });
  const calendar = castCalendar(castAt, timeZone);
  return { ...reading, calendar };
}

/** Xiao Liu Ren cast at a moment, using the local lunar calendar. */
export function xiaoLiuRen(castAt: string, timeZone: string) {
  const cal = castCalendar(castAt, timeZone);
  return { calendar: cal, ...liuRenSteps(cal.lunarMonth, cal.lunarDay, cal.hourBranch) };
}
