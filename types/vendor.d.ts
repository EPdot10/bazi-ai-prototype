declare module 'lunar-javascript' {
  interface EightChar {
    getYear(): string;
    getMonth(): string;
    getDay(): string;
    getTime(): string;
    getDayGan(): string;
    getYearNaYin(): string;
    getMonthNaYin(): string;
    getDayNaYin(): string;
    getTimeNaYin(): string;
    getYearDiShi(): string;
    getMonthDiShi(): string;
    getDayDiShi(): string;
    getTimeDiShi(): string;
    getYearHideGan(): string[];
    getMonthHideGan(): string[];
    getDayHideGan(): string[];
    getTimeHideGan(): string[];
    getDayXunKong(): string;
    getMingGong(): string;
    getTaiYuan(): string;
    getYun(gender: number): Yun;
  }

  interface DaYun {
    getGanZhi(): string;
    getStartAge(): number;
    getStartYear(): number;
    getEndYear(): number;
  }

  interface Yun {
    getStartYear(): number;
    getStartMonth(): number;
    getStartDay(): number;
    getDaYun(): DaYun[];
  }

  interface JieQi {
    getName(): string;
    getSolar(): { toYmd(): string };
  }

  interface Lunar {
    getEightChar(): EightChar;
    getMonth(): number;
    getDay(): number;
    getTimeZhi(): string;
    getDayXunKong(): string;
    getYearInGanZhi(): string;
    getDayInGanZhi(): string;
    getMonthInGanZhiExact(): string;
    getYearInGanZhiByLiChun(): string;
    getMonthInChinese(): string;
    getDayInChinese(): string;
    getDayYi(): string[];
    getDayJi(): string[];
    getPrevJieQi(): JieQi;
    getNextJieQi(): JieQi;
  }

  export class Solar {
    static fromYmdHms(
      year: number,
      month: number,
      day: number,
      hour: number,
      minute: number,
      second: number,
    ): Solar;
    static fromYmd(year: number, month: number, day: number): Solar;
    getLunar(): Lunar;
  }
}

declare module 'tz-lookup' {
  export default function tzlookup(latitude: number, longitude: number): string;
}
