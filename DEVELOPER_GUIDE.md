# C-CDA Validation API: Integration Guide

This guide describes how to integrate the C-CDA (Consolidated Clinical Document Architecture) Validation Service into your EHR or health information system. This service is architected to meet **ONC § 170.315(b)(1)** certification requirements.

##  Architecture Overview

The system is a Node.js microservice that utilizes the `oe-cda-schematron` engine and official HL7 C-CDA 2.1 Schematron rules to perform deep structural and vocabulary validation.

- **Stack**: Node.js, Express, Fast-XML-Parser
- **Validation Engine**: HL7/ONC-aligned Schematron rules (`Consolidation.sch`)
- **Format**: RESTful API (XML In / JSON Out)

##  Getting Started

### 1. Prerequisites
- Node.js (v18+)
- NPM

### 2. Installation & Startup
```powershell
# Navigate to backend
cd backend
npm install

# Start the server
node server.js
```
The service will start on `http://localhost:3001`.

## API Specification

### Validate C-CDA Document
Performs structural, template, and vocabulary validation against HL7/ONC standards.

- **Endpoint**: `POST /api/v1/validate`
- **Content-Type**: `application/xml`
- **Request Body**: Raw C-CDA XML content (string).

#### Example Request (cURL)
```bash
curl -X POST http://localhost:3001/api/v1/validate \
     -H "Content-Type: application/xml" \
     --data-binary "@my_ccd_document.xml"
```

#### Example Response (JSON)
```json
{
  "documentType": "Continuity of Care Document (CCD)",
  "summary": {
    "errors": 1,
    "warnings": 0,
    "info": 0
  },
  "details": [
    {
      "severity": "Error",
      "category": "Conformance",
      "description": "The Patient SHALL have a first name (given).",
      "xpath": "/ClinicalDocument[1]/recordTarget[1]/patientRole[1]/patient[1]",
      "line": 42
    }
  ],
  "performance": {
    "durationMs": 145
  }
}
```

## Meeting ONC Certification Criteria

To pass **ONC § 170.315(b)(1)**, the developer must demonstrate the following using this API:

| Requirement | Implementation Detail |
| :--- | :--- |
| **(i) Parse Documents** | The service automatically detects `CCD`, `Referral Note`, and `Discharge Summary` templates. |
| **(ii) Detect Errors** | The API catches template-level, section-level, and entry-level errors (e.g., incorrect OIDs or codes). |
| **(iii) Process Data Elements** | Mandatory templates are checked for required elements (e.g., Medications, Allergies). |
| **(iv) Null Combinations** | The logic correctly interprets `nullFlavor` in required sections to avoid false failures. |
| **(v) Record & Notify** | The API response provides a structured JSON object that your EHR can use to display notifications to the user. |

##  Modifying Validation Rules

Validation rules are stored in `backend/rules/Consolidated CDA Templates for Clinical Notes (US Realm) DSTU R2.1.sch`. 
- To add custom business rules (e.g., specific oncology requirements), edit the `.sch` file following the Schematron ISO standard.
- Changes take effect immediately without needing to restart the server (the service caches the content, so a restart is only needed if you want to force-reload, or you can implement a cache-clearing endpoint).

##  Client Integration Examples

### Node.js (Axios)
```javascript
const axios = require('axios');
const fs = require('fs');

async function validateDocument(filePath) {
  const xml = fs.readFileSync(filePath, 'utf8');
  const response = await axios.post('http://localhost:3001/api/v1/validate', xml, {
    headers: { 'Content-Type': 'application/xml' }
  });
  return response.data;
}
```

