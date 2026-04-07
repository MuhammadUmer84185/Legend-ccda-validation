const fs = require('fs');
const path = require('path');
const http = require('http');

const API_URL = 'http://localhost:3001/api/v1/validate';
const TEST_DIR = path.join(__dirname, 'scenarios');

/**
 * Sends a validation request to the API.
 * @param {string} xml - The XML content.
 */
function validateXml(xml) {
  return new Promise((resolve, reject) => {
    const req = http.request(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/xml',
        'Content-Length': Buffer.byteLength(xml),
      },
    }, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error(`Failed to parse response: ${data}`));
        }
      });
    });

    req.on('error', reject);
    req.write(xml);
    req.end();
  });
}

async function runTests() {
  console.log('--- STARTING C-CDA CERTIFICATION TEST SUITE ---\n');
  const files = fs.readdirSync(TEST_DIR).filter(f => f.endsWith('.xml'));

  let totalTests = 0;
  let passedTests = 0;
  let neutralCount = 0;

  for (const file of files) {
    const isPrefixed = file.startsWith('Valid_') || file.startsWith('NT_');
    if (isPrefixed) totalTests++;
    else neutralCount++;

    console.log(`[TEST] ${file}...`);
    const xml = fs.readFileSync(path.join(TEST_DIR, file), 'utf8');

    try {
      const report = await validateXml(xml);
      console.log(`      [-] Document Type: ${report.documentType}`);
      console.log(`      [-] Errors: ${report.summary.errors}, Warnings: ${report.summary.warnings}`);

      // Assertions based on prefixes (A)(1)(v)
      if (file.startsWith('Valid_')) {
        if (report.summary.errors === 0) {
          console.log('      [PASS] Valid document correctly identified.');
          passedTests++;
        } else {
          console.log('      [FAIL] Expected 0 errors but found ' + report.summary.errors);
        }
      } else if (file.startsWith('NT_')) {
        if (report.summary.errors > 0) {
          console.log(`      [PASS] Negative test correctly identified ${report.summary.errors} errors.`);
          passedTests++;
        } else {
          console.log('      [FAIL] Expected errors but document passed validation.');
        }
      } else {
        // Neutral result for files without special prefixes
        const status = report.summary.errors === 0 ? '✓ CLEAN' : '⨯ ERRORS FOUND';
        console.log(`      [RESULT] ${status}`);
      }

      if (report.details.length > 0 && (report.summary.errors > 0)) {
        console.log('      [DETAILS (First 3 errors)]:');
        report.details.slice(0, 3).forEach(d => console.log(`        - ${d.severity}: ${d.description}`));
        if (report.details.length > 3) console.log(`        ... and ${report.details.length - 3} more issues.`);
      }
    } catch (error) {
      console.error(`      [ERROR] Request failed: ${error.message}`);
    }
    console.log('');
  }

  console.log('--- TEST SUMMARY ---');
  console.log(`CERTIFICATION SCENARIOS: ${passedTests}/${totalTests} PASSED`);
  console.log(`EXTRA SAMPLES: ${neutralCount} PROCESSED`);

  if (totalTests > 0 && passedTests === totalTests) {
    console.log('\nRESULT: SUCCESS - Core certification scenarios passed.');
  } else if (totalTests > 0) {
    console.log('\nRESULT: FAILURE - Some certification scenarios failed.');
  } else {
    console.log('\nRESULT: INCOMPLETE - No certification scenarios found in tests/scenarios.');
  }
}

runTests();
