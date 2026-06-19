const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Path to data storage files
const DATA_DIR = path.join(__dirname, 'data');
const RATES_FILE = path.join(DATA_DIR, 'rates.json');
const BILLS_FILE = path.join(DATA_DIR, 'bills.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
}

// Initialize rates.json if not present
const defaultRates = {
    broiler: 220,
    naatukoli: 450,
    turkey: 600,
    kaadai: 40
};
if (!fs.existsSync(RATES_FILE)) {
    fs.writeFileSync(RATES_FILE, JSON.stringify(defaultRates, null, 2), 'utf8');
}

// Initialize bills.json if not present
if (!fs.existsSync(BILLS_FILE)) {
    fs.writeFileSync(BILLS_FILE, JSON.stringify([], null, 2), 'utf8');
}

// Middleware
app.use(express.json());
// Serve static assets (HTML, CSS, JS) from the current folder
app.use(express.static(__dirname));

/* ==========================================================================
   REST API ENDPOINTS
   ========================================================================== */

// Helper: Read file safety
function readJSONFile(filePath, defaultValue = []) {
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error(`Error reading ${filePath}:`, err);
        return defaultValue;
    }
}

// Helper: Write file safety
function writeJSONFile(filePath, data) {
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
        return true;
    } catch (err) {
        console.error(`Error writing to ${filePath}:`, err);
        return false;
    }
}

// 1. GET /api/rates - Get current daily rates
app.get('/api/rates', (req, res) => {
    const rates = readJSONFile(RATES_FILE, defaultRates);
    res.json(rates);
});

// 2. POST /api/rates - Save daily rates
app.post('/api/rates', (req, res) => {
    const { broiler, naatukoli, turkey, kaadai } = req.body;
    
    if (broiler === undefined || naatukoli === undefined || turkey === undefined || kaadai === undefined) {
        return res.status(400).json({ error: 'All rate fields are required.' });
    }

    const newRates = {
        broiler: parseFloat(broiler),
        naatukoli: parseFloat(naatukoli),
        turkey: parseFloat(turkey),
        kaadai: parseFloat(kaadai)
    };

    if (writeJSONFile(RATES_FILE, newRates)) {
        res.json({ message: 'Rates updated successfully', rates: newRates });
    } else {
        res.status(500).json({ error: 'Failed to save rates.' });
    }
});

// 3. GET /api/bills - Fetch past transactions history
app.get('/api/bills', (req, res) => {
    const bills = readJSONFile(BILLS_FILE, []);
    res.json(bills);
});

// 4. POST /api/bills - Save a new customer bill
app.post('/api/bills', (req, res) => {
    const billObj = req.body;

    if (!billObj || !billObj.billNo || !billObj.items) {
        return res.status(400).json({ error: 'Invalid bill object.' });
    }

    const bills = readJSONFile(BILLS_FILE, []);
    
    // Add bill object to the top (newest first)
    bills.unshift(billObj);

    if (writeJSONFile(BILLS_FILE, bills)) {
        res.json({ message: 'Bill saved successfully', bill: billObj });
    } else {
        res.status(500).json({ error: 'Failed to save bill.' });
    }
});

// 5. DELETE /api/bills - Clear all transaction histories
app.delete('/api/bills', (req, res) => {
    if (writeJSONFile(BILLS_FILE, [])) {
        res.json({ message: 'All transaction history cleared successfully.' });
    } else {
        res.status(500).json({ error: 'Failed to clear history.' });
    }
});

// 6. DELETE /api/bills/:id - Delete a specific bill by its ID
app.delete('/api/bills/:id', (req, res) => {
    const billId = req.params.id;
    let bills = readJSONFile(BILLS_FILE, []);
    
    const initialLength = bills.length;
    bills = bills.filter(bill => bill.id !== billId);

    if (bills.length === initialLength) {
        return res.status(404).json({ error: 'Bill record not found.' });
    }

    if (writeJSONFile(BILLS_FILE, bills)) {
        res.json({ message: `Bill ${billId} deleted successfully.` });
    } else {
        res.status(500).json({ error: 'Failed to delete bill.' });
    }
});

// Start listening
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
