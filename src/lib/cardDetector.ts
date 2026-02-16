const CARD_PATTERNS: { pattern: RegExp; name: string }[] = [
  { pattern: /chase\s+sapphire\s+preferred/i, name: "Chase Sapphire Preferred" },
  { pattern: /chase\s+sapphire\s+reserve/i, name: "Chase Sapphire Reserve" },
  { pattern: /chase\s+freedom\s+unlimited/i, name: "Chase Freedom Unlimited" },
  { pattern: /chase\s+freedom\s+flex/i, name: "Chase Freedom Flex" },
  { pattern: /chase\s+freedom/i, name: "Chase Freedom" },
  { pattern: /chase/i, name: "Chase" },
  { pattern: /amex\s+platinum/i, name: "Amex Platinum" },
  { pattern: /amex\s+gold/i, name: "Amex Gold" },
  { pattern: /american\s+express\s+platinum/i, name: "Amex Platinum" },
  { pattern: /american\s+express\s+gold/i, name: "Amex Gold" },
  { pattern: /american\s+express/i, name: "American Express" },
  { pattern: /amex/i, name: "Amex" },
  { pattern: /citi\s+double\s+cash/i, name: "Citi Double Cash" },
  { pattern: /citi\s+custom\s+cash/i, name: "Citi Custom Cash" },
  { pattern: /citi\s+premier/i, name: "Citi Premier" },
  { pattern: /citibank/i, name: "Citi" },
  { pattern: /citi/i, name: "Citi" },
  { pattern: /capital\s+one\s+venture\s+x/i, name: "Capital One Venture X" },
  { pattern: /capital\s+one\s+venture/i, name: "Capital One Venture" },
  { pattern: /capital\s+one\s+savor/i, name: "Capital One Savor" },
  { pattern: /capital\s+one\s+quicksilver/i, name: "Capital One Quicksilver" },
  { pattern: /capital\s+one/i, name: "Capital One" },
  { pattern: /discover\s+it/i, name: "Discover It" },
  { pattern: /discover/i, name: "Discover" },
  { pattern: /bank\s+of\s+america/i, name: "Bank of America" },
  { pattern: /wells\s+fargo/i, name: "Wells Fargo" },
  { pattern: /us\s+bank/i, name: "US Bank" },
  { pattern: /barclays/i, name: "Barclays" },
  { pattern: /synchrony/i, name: "Synchrony" },
];

export function detectCardName(text: string): string {
  for (const { pattern, name } of CARD_PATTERNS) {
    if (pattern.test(text)) {
      return name;
    }
  }
  return "";
}
