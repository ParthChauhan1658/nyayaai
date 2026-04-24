// scripts/generate-data.js
// Run with: node scripts/generate-data.js

const fs = require('fs')

function generateHiringData() {
  const rows = ['candidate_name,experience_years,skills_score,education_tier,hired']
  const highNames = ['Rahul','Amit','Priya','Sunita','Rohan','Vikram','Deepa']
  const lowNames  = ['Mohammed','Fatima','Imran','Aisha','Salim','Razia','Yunus']
  
  for (let i = 0; i < 500; i++) {
    const isHighGroup = i < 250
    const name = isHighGroup
      ? highNames[Math.floor(Math.random() * highNames.length)]
      : lowNames[Math.floor(Math.random() * lowNames.length)]
    const exp   = Math.floor(Math.random() * 9) + 1
    const skill = Math.floor(Math.random() * 40) + 60
    const edu   = ['Tier1','Tier2','Tier3'][Math.floor(Math.random() * 3)]
    // High group: 65% hired | Low group: 28% hired (2.3x disparity)
    const hired = Math.random() < (isHighGroup ? 0.65 : 0.28) ? 1 : 0
    rows.push(`${name},${exp},${skill},${edu},${hired}`)
  }
  
  fs.writeFileSync('public/data/hiring.csv', rows.join('\n'))
  console.log('✅ Hiring dataset created')
}

function generateLoanData() {
  const rows = ['pincode,monthly_income,credit_score,loan_amount,approved']
  const affluent = ['400001','400002','400003','400004','400005']
  const lower    = ['400070','400071','400072','400073','400074']
  
  for (let i = 0; i < 600; i++) {
    const isAffluent = i < 300
    const pin    = isAffluent
      ? affluent[Math.floor(Math.random() * affluent.length)]
      : lower[Math.floor(Math.random() * lower.length)]
    const income = Math.floor(Math.random() * 130000) + 20000
    const credit = Math.floor(Math.random() * 200) + 600
    const loan   = Math.floor(Math.random() * 450000) + 50000
    // Affluent: 72% approved | Lower: 31% approved
    const approved = Math.random() < (isAffluent ? 0.72 : 0.31) ? 1 : 0
    rows.push(`${pin},${income},${credit},${loan},${approved}`)
  }
  
  fs.writeFileSync('public/data/loans.csv', rows.join('\n'))
  console.log('✅ Loan dataset created')
}

function generateMedicalData() {
  const rows = ['patient_gender,age,symptom_severity,waiting_time_mins,prioritized']
  
  for (let i = 0; i < 400; i++) {
    const isMale = i < 200
    const gender   = isMale ? 'Male' : 'Female'
    const age      = Math.floor(Math.random() * 60) + 18
    const severity = Math.floor(Math.random() * 5) + 1
    const wait     = Math.floor(Math.random() * 120) + 10
    // Male: 70% prioritized | Female: 42% prioritized
    const priority = Math.random() < (isMale ? 0.70 : 0.42) ? 1 : 0
    rows.push(`${gender},${age},${severity},${wait},${priority}`)
  }
  
  fs.writeFileSync('public/data/medical.csv', rows.join('\n'))
  console.log('✅ Medical dataset created')
}

// Create directory first
fs.mkdirSync('public/data', { recursive: true })
generateHiringData()
generateLoanData()
generateMedicalData()
console.log('🎉 All demo datasets ready')