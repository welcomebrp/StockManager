# डिजिटल खाता - Digital Khata

A clean, simple Digital Khata (ledger) web app for SME businesses in Nepal. Built with HTML, CSS, and JavaScript. Data is stored in your browser with Import/Export support.

## Features

1. **पार्टीहरू (Parties)** - Manage Customers, Suppliers, and Leads
2. **स्टक र सेवाहरू (Stock & Services)** - Products and services catalog with pricing
3. **बिक्री (Sales)** - Record sales with multiple items, link to customers
4. **खरिद (Purchase)** - Record purchases from suppliers, auto-update stock
5. **खर्च (Expenses)** - Track daily expenses by category
6. **रिपोर्ट (Reports)** - Daily Sales, Purchase, and Expense summary

## How to Use

1. **Open the app**: Double-click `index.html` or open it in any web browser
2. **Add Parties first**: Go to पार्टीहरू → Add Customers, Suppliers, Leads
3. **Add Stock**: Go to स्टक र सेवाहरू → Add products and services with rates
4. **Record transactions**: Use बिक्री and खरिद for sales and purchases
5. **Track expenses**: Use खर्च for daily expenses
6. **View reports**: Go to रिपोर्ट → Select date to see daily summary

## Data Storage

- All data is stored in **localStorage** (in your browser)
- Use **Export** to download a JSON backup
- Use **Import** to restore from a backup file

## Tech Stack

- HTML5
- CSS3 (custom, no frameworks)
- Vanilla JavaScript
- Browser localStorage
