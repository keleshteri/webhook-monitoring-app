# Webhook Monitor 🔔

A very simple app to monitor incoming webhooks, see where they come from, and view the data.

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the server:**
   ```bash
   npm start
   ```

3. **Open the dashboard:**
   Open your browser to `http://localhost:3000`

4. **Send webhooks to:**
   ```
   http://localhost:3000/webhook
   ```

## Features

✅ Monitors all HTTP methods (GET, POST, PUT, DELETE, etc.)
✅ Shows source IP address
✅ Displays all headers
✅ Shows query parameters
✅ Shows request body
✅ Auto-refreshes every 2 seconds
✅ Stores last 50 webhooks
✅ Clear button to reset

## Testing

Test with curl:
```bash
# POST with JSON
curl -X POST http://localhost:3000/webhook \
  -H "Content-Type: application/json" \
  -d '{"test": "data", "user": "john"}'

# GET with query params
curl "http://localhost:3000/webhook?id=123&name=test"

# With custom headers
curl -X POST http://localhost:3000/webhook \
  -H "X-Custom-Header: MyValue" \
  -d '{"event": "user.created"}'
```

That's it! 🎉
