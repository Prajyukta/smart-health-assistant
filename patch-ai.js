const fs = require('fs');
const path = require('path');
const file = path.join('C:\\Users\\prajy\\OneDrive\\Desktop\\medi-alarm\\backend\\src\\config\\ai.ts');
let content = fs.readFileSync(file, 'utf8');

content = content.replace(
  /export const analyzeWithGPT = async \(text: string, reportType: string\): Promise<string> => \{/,
  "export const analyzeWithGPT = async (text: string, reportType: string, historySummary: string = ''): Promise<string> => {"
);

content = content.replace(
  /CRITICAL RULES:/,
  `\${historySummary ? \`PAST HISTORY FOR TREND ANALYSIS:\\n\${historySummary}\\n\\n\` : ''}CRITICAL RULES:
- Use the provided PAST HISTORY (if available) ONLY to add historical context to "summary" and "recommendations" by comparing new results with older ones.`
);

fs.writeFileSync(file, content);
console.log('patched ai.ts');