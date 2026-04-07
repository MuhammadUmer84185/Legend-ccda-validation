const { XMLParser } = require('fast-xml-parser');
const oeSchematron = require('oe-cda-schematron');
const fs = require('fs');
const path = require('path');

// Initialize XML Parser
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
});

// Paths for Schematron files
const SCHEMATRON_PATH = path.join(__dirname, 'rules', 'Consolidated CDA Templates for Clinical Notes (US Realm) DSTU R2.1.sch');

// Cache for parsed Schematron content
let cachedSchContent = null;

/**
 * Validates a C-CDA XML document against HL7/ONC rules.
 * @param {string} xml - The C-CDA XML content.
 */
async function validate(xml) {
  const startTime = Date.now();
  const results = {
    documentType: 'Unknown',
    summary: {
      errors: 0,
      warnings: 0,
      info: 0,
    },
    details: [],
    performance: {
      durationMs: 0,
    },
  };

  try {
    // 1. Identify Document Type (A)(1)(i)
    const jsonObj = parser.parse(xml);
    const clinicalDocument = jsonObj.ClinicalDocument;
    if (clinicalDocument && clinicalDocument.templateId) {
      const templateIds = Array.isArray(clinicalDocument.templateId) 
        ? clinicalDocument.templateId 
        : [clinicalDocument.templateId];
      
      const roots = templateIds.map(t => t['@_root']);
      
      if (roots.includes('2.16.840.1.113883.10.20.22.1.1')) results.documentType = 'Continuity of Care Document (CCD)';
      else if (roots.includes('2.16.840.1.113883.10.20.22.1.14')) results.documentType = 'Referral Note';
      else if (roots.includes('2.16.840.1.113883.10.20.22.1.8')) results.documentType = 'Discharge Summary';
    }

    // 2. Perform Schematron Validation (A)(1)(ii-iv)
    if (!cachedSchContent) {
      console.log('Loading official Schematron... (this may take a few seconds)');
      cachedSchContent = fs.readFileSync(SCHEMATRON_PATH, 'utf8');
    }
    
    // oe-cda-schematron returns { errorCount, warningCount, errors, warnings }
    // The version used in this project returns arrays of objects with { type, description, path, line }
    const validationResult = oeSchematron.validate(xml, cachedSchContent);
    const validationErrors = (validationResult.errors || []).concat(validationResult.warnings || []);

    // 3. Map results (A)(1)(v)
    validationErrors.forEach(err => {
      const severity = err.type === 'error' ? 'Error' : 'Warning';
      results.summary[err.type === 'error' ? 'errors' : 'warnings']++;
      
      results.details.push({
        severity,
        category: 'Conformance',
        description: err.description,
        xpath: err.path,
        line: err.line,
      });
    });

  } catch (error) {
    console.error('Validation Logic Error:', error);
    results.summary.errors++;
    results.details.push({
      severity: 'Error',
      category: 'System',
      description: `Failed to execute validation: ${error.message}`,
    });
  }

  results.performance.durationMs = Date.now() - startTime;
  return results;
}

module.exports = { validate };
