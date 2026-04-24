// lib/biasEngine.ts
import Papa from 'papaparse'
import * as ss from 'simple-statistics'

export interface BiasResult {
  attribute: string
  column: string
  affectedGroup: string
  favoredGroup: string
  disparityPercent: number
  disparateImpactRatio: number
  severity: 'critical' | 'high' | 'medium' | 'low' | 'clean'
  pValue: number
  sampleSizes: Record<string, number>
  isSignificant: boolean
}

export interface AnalysisResult {
  status: 'bias_detected' | 'clean'
  totalRecords: number
  overallSeverity: string
  findings: BiasResult[]
  domain: string
}

// Columns that signal protected attributes — India specific
const PROTECTED_KEYWORDS: Record<string, string[]> = {
  'Gender Bias':        ['gender', 'sex'],
  'Name Proxy Bias':    ['name', 'first_name', 'candidate_name'],
  'Location Proxy Bias':['pincode', 'zip', 'zipcode', 'pin_code', 'area'],
  'Age Bias':           ['age', 'dob'],
  'Religion Proxy':     ['community', 'religion', 'faith'],
  'Education Tier Bias':['college', 'education_tier', 'institution'],
}

export async function analyzeCSV(
  csvPath: string,
  outcomeColumn: string,
  domain: string
): Promise<AnalysisResult> {
  
  // Fetch and parse CSV
  const response = await fetch(csvPath)
  const text = await response.text()
  const { data } = Papa.parse(text, { header: true, dynamicTyping: true })
  const rows = data as Record<string, any>[]
  
  if (!rows.length) throw new Error('Empty dataset')

  const findings: BiasResult[] = []

  // Check each column for protected attribute signals
  for (const [biasType, keywords] of Object.entries(PROTECTED_KEYWORDS)) {
    for (const col of Object.keys(rows[0])) {
      const colLower = col.toLowerCase()
      const isProtected = keywords.some(k => colLower.includes(k))
      if (!isProtected || col === outcomeColumn) continue

      const result = computeDisparateImpact(rows, col, outcomeColumn, biasType)
      if (result && result.isSignificant) {
        findings.push(result)
      }
    }
  }

  // Sort by severity
  const order = { critical: 0, high: 1, medium: 2, low: 3 }
  findings.sort((a, b) => order[a.severity] - order[b.severity])

  return {
    status: findings.length > 0 ? 'bias_detected' : 'clean',
    totalRecords: rows.length,
    overallSeverity: findings[0]?.severity || 'clean',
    findings: findings.slice(0, 3), // Top 3 only
    domain
  }
}

function computeDisparateImpact(
  rows: Record<string, any>[],
  protectedCol: string,
  outcomeCol: string,
  biasType: string
): BiasResult | null {
  
  // Group rows by protected attribute value
  const groups: Record<string, number[]> = {}
  for (const row of rows) {
    const groupVal = String(row[protectedCol] ?? 'Unknown')
    const outcome = Number(row[outcomeCol])
    if (isNaN(outcome)) continue
    if (!groups[groupVal]) groups[groupVal] = []
    groups[groupVal].push(outcome)
  }

  const groupNames = Object.keys(groups).filter(g => groups[g].length >= 10)
  if (groupNames.length < 2) return null

  // Compute selection rate per group
  const rates: Record<string, number> = {}
  for (const g of groupNames) {
    rates[g] = ss.mean(groups[g])
  }

  const favored  = Object.entries(rates).sort((a, b) => b[1] - a[1])[0]
  const affected = Object.entries(rates).sort((a, b) => a[1] - b[1])[0]

  if (favored[1] === 0) return null

  const diRatio = affected[1] / favored[1]
  const disparity = Math.round((1 - diRatio) * 100)

  // Chi-square significance test
  const contingency = groupNames.map(g => {
    const n = groups[g].length
    const pos = Math.round(rates[g] * n)
    return [pos, n - pos]
  })

  const { pValue } = chiSquareTest(contingency)
  const isSignificant = pValue < 0.05

  // Severity classification (80% rule standard)
  let severity: BiasResult['severity'] = 'low'
  if (diRatio < 0.50) severity = 'critical'
  else if (diRatio < 0.65) severity = 'high'
  else if (diRatio < 0.80) severity = 'medium'

  return {
    attribute: biasType,
    column: protectedCol,
    affectedGroup: affected[0],
    favoredGroup: favored[0],
    disparityPercent: disparity,
    disparateImpactRatio: Math.round(diRatio * 100) / 100,
    severity,
    pValue: Math.round(pValue * 10000) / 10000,
    sampleSizes: Object.fromEntries(groupNames.map(g => [g, groups[g].length])),
    isSignificant
  }
}

// Simple chi-square implementation (no external dependency needed)
function chiSquareTest(table: number[][]): { pValue: number } {
  const rowSums = table.map(r => r.reduce((a, b) => a + b, 0))
  const colSums = table[0].map((_, ci) => table.reduce((s, r) => s + r[ci], 0))
  const total   = rowSums.reduce((a, b) => a + b, 0)

  let chi2 = 0
  for (let r = 0; r < table.length; r++) {
    for (let c = 0; c < table[0].length; c++) {
      const expected = (rowSums[r] * colSums[c]) / total
      if (expected > 0) {
        chi2 += Math.pow(table[r][c] - expected, 2) / expected
      }
    }
  }

  const df = (table.length - 1) * (table[0].length - 1)
  // Approximate p-value for df=1 (most common case)
  const pValue = df === 1 ? Math.exp(-chi2 / 2) : Math.exp(-chi2 / (2 * df))
  return { pValue: Math.min(pValue, 1) }
}