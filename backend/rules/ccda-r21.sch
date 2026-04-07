<?xml version="1.0" encoding="UTF-8"?>
<sch:schema xmlns:sch="http://purl.oclc.org/dsdl/schematron" queryBinding="xslt2">
  <sch:ns prefix="cda" uri="urn:hl7-org:v3"/>
  <sch:ns prefix="xsi" uri="http://www.w3.org/2001/XMLSchema-instance"/>

  <!-- Document Template Rules -->
  <sch:pattern id="p-document-templates">
    <sch:rule id="r-clinical-document" context="cda:ClinicalDocument">
      <!-- CCD Template ID check (A)(1)(i) -->
      <sch:assert id="a-ccd-template" 
                  test="cda:templateId[@root='2.16.840.1.113883.10.20.22.1.1' or @root='2.16.840.1.113883.10.20.22.1.14' or @root='2.16.840.1.113883.10.20.22.1.8']">
        The ClinicalDocument SHALL contain a valid CCD (2.16.840.1.113883.10.20.22.1.1), Referral Note (2.16.840.1.113883.10.20.22.1.14), or Discharge Summary (2.16.840.1.113883.10.20.22.1.8) Template ID.
      </sch:assert>
      
      <!-- Bad Doc Code (A)(1)(ii) -->
      <sch:assert id="a-doc-code" 
                  test="cda:code[@code='34133-9' and @codeSystem='2.16.840.1.113883.6.1']">
        The ClinicalDocument/code SHALL be LOINC 34133-9 (CCD) and use codeSystem 2.16.840.1.113883.6.1.
      </sch:assert>

      <!-- Bad Doc Effective Time (A)(1)(ii) -->
      <sch:assert id="a-doc-effective-time" 
                  test="cda:effectiveTime[@value]">
        The ClinicalDocument/effectiveTime SHALL have a value attribute.
      </sch:assert>
    </sch:rule>
  </sch:pattern>

  <!-- Patient Demographics Rules (A)(1)(ii) -->
  <sch:pattern id="p-patient-demographics">
    <sch:rule id="r-patient-role" context="//cda:patientRole">
      <sch:assert id="a-patient-given" 
                  test="cda:patient/cda:name/cda:given">
        The Patient SHALL have a first name (given).
      </sch:assert>
      <sch:assert id="a-patient-family" 
                  test="cda:patient/cda:name/cda:family">
        The Patient SHALL have a last name (family).
      </sch:assert>
      
      <!-- Gender (A)(1)(ii) -->
      <sch:assert id="a-patient-gender" 
                  test="cda:patient/cda:administrativeGenderCode[@codeSystem='2.16.840.1.113883.5.1']">
        The administrativeGenderCode SHALL use the correct Code System (2.16.840.1.113883.5.1).
      </sch:assert>
    </sch:rule>
  </sch:pattern>

  <!-- Section and Entry Rules (A)(1)(iii-iv) -->
  <sch:pattern id="p-sections">
    <sch:rule id="r-allergy-section" context="//cda:section[cda:templateId[@root='2.16.840.1.113883.10.20.22.2.6.1']]">
      <sch:assert id="a-allergy-code" 
                  test="cda:code[@code='48765-2']">
        The Allergy Section SHALL use LOINC code 48765-2.
      </sch:assert>
      
      <!-- Null Flavor Handling (A)(1)(iv) -->
      <sch:assert id="a-allergy-text" 
                  test="cda:text or @nullFlavor">
        The Allergy Section SHOULD contain text or have a nullFlavor if empty.
      </sch:assert>
    </sch:rule>
  </sch:pattern>

</sch:schema>
