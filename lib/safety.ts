// Deliberately simple screen: when a message suggests a person may be in
// danger, the product stops "reading the chart" and points to real help.
const PATTERNS = [
  /suicid/i,
  /kill (myself|me)/i,
  /end (my|it all) life/i,
  /end it all/i,
  /self[- ]?harm/i,
  /hurt myself/i,
  /don'?t want to (live|be alive)/i,
  /想死/,
  /自杀/,
  /轻生/,
  /不想活/,
  /伤害自己/,
  /自残/,
];

export function needsCrisisSupport(text: string) {
  return PATTERNS.some((pattern) => pattern.test(text));
}

export function crisisMessage(locale: 'en' | 'zh') {
  return locale === 'zh'
    ? '听起来你现在很不好受。这种时候命盘帮不上忙，但人可以。请联系你信任的人，或拨打当地的危机支持热线：澳大利亚 Lifeline 13 11 14，美国 988，英国 Samaritans 116 123，新西兰 1737。如果你有立即的危险，请拨打当地急救电话（澳大利亚 000）。'
    : 'It sounds like things are really hard right now. A chart can’t help with this, but people can. Please reach out to someone you trust, or a crisis line: Lifeline Australia 13 11 14, US 988, UK Samaritans 116 123, NZ 1737. If you are in immediate danger, call your local emergency number (000 in Australia).';
}
