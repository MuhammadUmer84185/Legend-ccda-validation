const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');
const { validate } = require('./validator-service');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(morgan('dev'));
app.use(express.text({ type: 'application/xml', limit: '10mb' }));
app.use(express.json());

// Main validation endpoint
app.post('/api/v1/validate', async (req, res) => {
  try {
    const xml = req.body;
    if (!xml) {
      return res.status(400).json({ error: 'No XML content provided' });
    }

    const report = await validate(xml);
    res.json(report);
  } catch (error) {
    console.error('Validation Error:', error);
    res.status(500).json({ error: 'Internal Server Error', details: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`C-CDA Validator API running on port ${PORT}`);
});
