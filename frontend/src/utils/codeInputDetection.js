const INPUT_PATTERNS = {
  python: [
    /\binput\s*\(/,
    /\braw_input\s*\(/,
  ],
  javascript: [
    /\breadline\s*\(/,
    /readline\.createInterface/,
    /prompt\s*\(/,
  ],
  typescript: [
    /\breadline\s*\(/,
    /readline\.createInterface/,
    /prompt\s*\(/,
  ],
  java: [
    /Scanner\s*\(/,
    /\.next(?:Line|Int|Long|Double|Float|Boolean)?\s*\(/,
    /System\.in/,
    /BufferedReader/,
  ],
  cpp: [
    /\bcin\s*>>/,
    /\bscanf\s*\(/,
    /\bgetline\s*\(/,
    /\bstd::getline\s*\(/,
  ],
  go: [
    /\bfmt\.Scan(?:ln|f)?\s*\(/,
    /\bfmt\.Fscan(?:ln|f)?\s*\(/,
  ],
}

export function codeNeedsInteractiveInput(code, language) {
  if (!code?.trim()) return false
  const patterns = INPUT_PATTERNS[language] || []
  return patterns.some((pattern) => pattern.test(code))
}
