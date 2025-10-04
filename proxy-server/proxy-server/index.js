const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { HttpsProxyAgent } = require('https-proxy-agent');

const proxyHost = 'proxy-us.proxy-cheap.com';
const proxyPort = 5959;
const proxyUsername = 'pcGFxBOiBi-res-any';
const proxyPassword = 'PC_9gjyVjJZlHzPspRPP';

const app = express();

const proxyUrl = `http://${proxyUsername}:${proxyPassword}@${proxyHost}:${proxyPort}`;
const proxyAgent = new HttpsProxyAgent(proxyUrl);

const targetUrl = 'https://betproexch.com/Users/Login';
console.log('Proxy target URL:', targetUrl);

app.use(
  '/betproexch',
  createProxyMiddleware({
    target: targetUrl,
    changeOrigin: true,
    pathRewrite: { '^/betproexch': '' },
    secure: false,
    agent: proxyAgent,
    onProxyReq: (proxyReq, req, res) => {
      const auth = Buffer.from(`${proxyUsername}:${proxyPassword}`).toString('base64');
      proxyReq.setHeader('Proxy-Authorization', `Basic ${auth}`);
      proxyReq.setHeader('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    },
    onError: (err, req, res) => {
      console.error('Proxy error:', err);
      res.status(500).send('Proxy error: ' + err.message);
    }
  })
);

app.get('/', (req, res) => {
  res.send('Proxy server is running. Use /betproexch for proxy requests.');
});

app.listen(3000, () => {
  console.log('Proxy server running on http://localhost:3000');
}); 