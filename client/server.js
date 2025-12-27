const express = require('express');
const httpProxy = require('http-proxy');
const path = require('path');

const app = express();
const proxy = httpProxy.createProxyServer({
  target: 'http://localhost:5000',
  changeOrigin: true
});

// Proxy API requests
app.use('/api', proxy);

// Serve static files
app.use(express.static(path.join(__dirname, 'build')));

// Fallback to index.html for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

app.listen(3000, () => {
  console.log('Frontend server running on http://localhost:3000');
  console.log('Proxy configured to http://localhost:5000/api');
});
