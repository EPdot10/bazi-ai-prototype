declare module 'lunar-javascript' {
  interface EightChar {
    getYear(): string;
    getMonth(): string;
    getDay(): string;
    getTime(): string;
    getDayGan(): string;
  }

  interface JieQi {
    getName(): string;
    getSolar(): { toYmd(): string };
  }

  interface Lunar {
    getEightChar(): EightChar;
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
