const express = require("express");
const app = express();
const PORT = 3000;

// Store webhooks in memory (last 50)
const webhooks = [];
const MAX_WEBHOOKS = 50;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve the HTML page
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Webhook Monitor</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: Arial, sans-serif;
      background: #f5f5f5;
      padding: 20px;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      background: white;
      border-radius: 8px;
      padding: 20px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    h1 {
      color: #333;
      margin-bottom: 10px;
    }
    .info {
      background: #e3f2fd;
      padding: 15px;
      border-radius: 4px;
      margin-bottom: 20px;
    }
    .info code {
      background: #fff;
      padding: 2px 6px;
      border-radius: 3px;
      font-family: monospace;
    }
    .stats {
      display: flex;
      gap: 20px;
      margin-bottom: 20px;
    }
    .stat {
      background: #f0f0f0;
      padding: 15px;
      border-radius: 4px;
      flex: 1;
    }
    .stat-value {
      font-size: 24px;
      font-weight: bold;
      color: #1976d2;
    }
    .webhook {
      border: 1px solid #ddd;
      border-radius: 4px;
      padding: 15px;
      margin-bottom: 15px;
      background: #fafafa;
    }
    .webhook-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 10px;
      padding-bottom: 10px;
      border-bottom: 1px solid #ddd;
    }
    .method {
      background: #4caf50;
      color: white;
      padding: 4px 8px;
      border-radius: 3px;
      font-weight: bold;
      font-size: 12px;
    }
    .method.POST { background: #2196f3; }
    .method.PUT { background: #ff9800; }
    .method.DELETE { background: #f44336; }
    .timestamp {
      color: #666;
      font-size: 14px;
    }
    .source {
      color: #1976d2;
      margin-bottom: 10px;
      font-weight: bold;
    }
    .service-badge {
      display: inline-block;
      padding: 8px 16px;
      border-radius: 6px;
      font-weight: bold;
      color: white;
      margin-bottom: 10px;
      font-size: 16px;
    }
    .data-section {
      background: white;
      padding: 10px;
      border-radius: 4px;
      margin-top: 10px;
    }
    .data-title {
      font-weight: bold;
      margin-bottom: 5px;
      color: #555;
    }
    pre {
      background: #263238;
      color: #aed581;
      padding: 10px;
      border-radius: 4px;
      overflow-x: auto;
      font-size: 13px;
    }
    .no-webhooks {
      text-align: center;
      padding: 40px;
      color: #999;
    }
    .clear-btn {
      background: #f44336;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      margin-bottom: 20px;
    }
    .clear-btn:hover {
      background: #d32f2f;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>🔔 Webhook Monitor</h1>
    
    <div class="info">
      <strong>Webhook URL:</strong> <code>http://localhost:${PORT}/webhook</code><br>
      Accepts all HTTP methods (GET, POST, PUT, DELETE, etc.)
    </div>

    <div class="stats">
      <div class="stat">
        <div class="stat-value" id="total">0</div>
        <div>Total Webhooks</div>
      </div>
    </div>

    <button class="clear-btn" onclick="clearWebhooks()">Clear All</button>

    <div id="webhooks">
      <div class="no-webhooks">Waiting for webhooks...</div>
    </div>
  </div>

  <script>
    function formatJson(obj) {
      return JSON.stringify(obj, null, 2);
    }

    function loadWebhooks() {
      fetch('/api/webhooks')
        .then(res => res.json())
        .then(data => {
          document.getElementById('total').textContent = data.length;
          
          const container = document.getElementById('webhooks');
          
          if (data.length === 0) {
            container.innerHTML = '<div class="no-webhooks">Waiting for webhooks...</div>';
            return;
          }

          container.innerHTML = data.map(webhook => \`
            <div class="webhook">
              <div class="webhook-header">
                <div>
                  <span class="method \${webhook.method}">\${webhook.method}</span>
                  <span style="margin-left: 10px; color: #666;">\${webhook.path}</span>
                </div>
                <span class="timestamp">\${new Date(webhook.timestamp).toLocaleString()}</span>
              </div>
              
              \${webhook.service ? \`
                <div class="service-badge" style="background-color: \${webhook.service.color};">
                  \${webhook.service.icon} \${webhook.service.name}
                </div>
              \` : ''}
              
              <div class="source">
                📍 From: \${webhook.source}
              </div>

              \${webhook.headers ? \`
                <div class="data-section">
                  <div class="data-title">Headers:</div>
                  <pre>\${formatJson(webhook.headers)}</pre>
                </div>
              \` : ''}

              \${webhook.query && Object.keys(webhook.query).length > 0 ? \`
                <div class="data-section">
                  <div class="data-title">Query Parameters:</div>
                  <pre>\${formatJson(webhook.query)}</pre>
                </div>
              \` : ''}

              \${webhook.body && Object.keys(webhook.body).length > 0 ? \`
                <div class="data-section">
                  <div class="data-title">Body:</div>
                  <pre>\${formatJson(webhook.body)}</pre>
                </div>
              \` : ''}
            </div>
          \`).join('');
        });
    }

    function clearWebhooks() {
      if (confirm('Clear all webhooks?')) {
        fetch('/api/webhooks', { method: 'DELETE' })
          .then(() => loadWebhooks());
      }
    }

    // Load webhooks every 2 seconds
    loadWebhooks();
    setInterval(loadWebhooks, 2000);
  </script>
</body>
</html>
  `);
});

// Detect which service sent the webhook
function detectService(headers, body) {
  // Stripe
  if (headers["stripe-signature"]) {
    return { name: "Stripe", icon: "💳", color: "#635BFF" };
  }

  // Auth0 - multiple detection methods
  if (
    headers["auth0-webhook-signature"] ||
    headers["user-agent"]?.includes("Auth0") ||
    body?.source?.includes("auth0") ||
    body?.source?.includes("urn:auth0") ||
    (headers["authorization"]?.includes("Bearer") &&
      body?.data?.type === "user.updated")
  ) {
    return { name: "Auth0", icon: "🔐", color: "#EB5424" };
  }

  // Absorb LMS
  if (
    headers["absorb-signature"] ||
    headers["user-agent"]?.includes("Absorb") ||
    body?.eventName ||
    headers["host"]?.includes("absorb")
  ) {
    return { name: "Absorb LMS", icon: "📚", color: "#00A3E0" };
  }

  // GitHub
  if (headers["x-github-event"] || headers["user-agent"]?.includes("GitHub")) {
    return { name: "GitHub", icon: "🐙", color: "#24292e" };
  }

  // Shopify
  if (headers["x-shopify-topic"] || headers["x-shopify-hmac-sha256"]) {
    return { name: "Shopify", icon: "🛍️", color: "#96bf48" };
  }

  // Twilio
  if (
    headers["x-twilio-signature"] ||
    headers["user-agent"]?.includes("Twilio")
  ) {
    return { name: "Twilio", icon: "📱", color: "#F22F46" };
  }

  // SendGrid
  if (headers["user-agent"]?.includes("SendGrid")) {
    return { name: "SendGrid", icon: "📧", color: "#1A82E2" };
  }

  // Slack
  if (
    headers["user-agent"]?.includes("Slack") ||
    body?.type === "url_verification"
  ) {
    return { name: "Slack", icon: "💬", color: "#4A154B" };
  }

  // PayPal
  if (headers["user-agent"]?.includes("PayPal")) {
    return { name: "PayPal", icon: "💰", color: "#003087" };
  }

  // Square
  if (headers["square-signature"]) {
    return { name: "Square", icon: "⬛", color: "#000000" };
  }

  // Mailchimp
  if (headers["user-agent"]?.includes("Mailchimp")) {
    return { name: "Mailchimp", icon: "🐵", color: "#FFE01B" };
  }

  // Default - Unknown
  return { name: "Unknown Service", icon: "❓", color: "#666666" };
}

// Webhook endpoint - accepts all methods
app.all("/webhook", (req, res) => {
  const service = detectService(req.headers, req.body);

  const webhookData = {
    timestamp: new Date().toISOString(),
    method: req.method,
    path: req.path,
    source: req.ip || req.connection.remoteAddress,
    service: service,
    headers: req.headers,
    query: req.query,
    body: req.body,
  };

  webhooks.unshift(webhookData);

  // Keep only last 50 webhooks
  if (webhooks.length > MAX_WEBHOOKS) {
    webhooks.pop();
  }

  console.log(
    `📨 Webhook received: ${req.method} from ${service.icon} ${service.name}`
  );

  res.json({
    success: true,
    message: "Webhook received",
    receivedAt: webhookData.timestamp,
  });
});

// API to get all webhooks
app.get("/api/webhooks", (req, res) => {
  res.json(webhooks);
});

// API to clear webhooks
app.delete("/api/webhooks", (req, res) => {
  webhooks.length = 0;
  res.json({ success: true, message: "Webhooks cleared" });
});

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════╗
║   🔔 Webhook Monitor Running          ║
╠═══════════════════════════════════════╣
║  Dashboard: http://localhost:${PORT}     ║
║  Webhook:   http://localhost:${PORT}/webhook ║
╚═══════════════════════════════════════╝
  `);
});
