#!/usr/bin/env node

/**
 * Tiny static server for Dec2Bin web UI
 * Serves web/ and dist/ directories
 * No external dependencies - uses only Node.js built-in modules
 */

import { createServer } from 'http';
import { readFile, stat } from 'fs/promises';
import { join, extname, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || 'localhost';

// MIME types for common file extensions
const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.eot': 'application/vnd.ms-fontobject'
};

function getMimeType(filePath) {
    const ext = extname(filePath).toLowerCase();
    return MIME_TYPES[ext] || 'application/octet-stream';
}

function logRequest(method, url, status, size = 0) {
    const timestamp = new Date().toISOString();
    const sizeStr = size > 0 ? ` ${size}b` : '';
    console.log(`${timestamp} ${method} ${url} ${status}${sizeStr}`);
}

async function serveFile(res, filePath, requestPath) {
    try {
        const stats = await stat(filePath);
        
        if (!stats.isFile()) {
            return false;
        }

        const content = await readFile(filePath);
        const mimeType = getMimeType(filePath);
        
        res.writeHead(200, {
            'Content-Type': mimeType,
            'Content-Length': content.length,
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        });
        
        res.end(content);
        logRequest('GET', requestPath, 200, content.length);
        return true;
        
    } catch (error) {
        return false;
    }
}

async function handleRequest(req, res) {
    const method = req.method;
    let url = req.url;
    
    // Only handle GET requests
    if (method !== 'GET') {
        res.writeHead(405, { 'Content-Type': 'text/plain' });
        res.end('Method Not Allowed');
        logRequest(method, url, 405);
        return;
    }

    // Remove query string
    url = url.split('?')[0];
    
    // Decode URL
    try {
        url = decodeURIComponent(url);
    } catch (error) {
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end('Bad Request');
        logRequest(method, url, 400);
        return;
    }

    // Security: prevent directory traversal
    if (url.includes('..') || url.includes('\\')) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        res.end('Forbidden');
        logRequest(method, url, 403);
        return;
    }

    // Default to index.html for root
    if (url === '/') {
        url = '/index.html';
    }

    // Try to serve from web/ directory first
    const webPath = join(__dirname, 'web', url.slice(1));
    if (await serveFile(res, webPath, url)) {
        return;
    }

    // Try to serve from dist/ directory
    const distPath = join(__dirname, 'dist', url.slice(1));
    if (await serveFile(res, distPath, url)) {
        return;
    }

    // Try to serve from root directory (for package.json, etc.)
    const rootPath = join(__dirname, url.slice(1));
    if (await serveFile(res, rootPath, url)) {
        return;
    }

    // 404 Not Found
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>404 - Not Found</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            margin: 0;
            background: #f5f5f5;
            color: #333;
        }
        .error {
            text-align: center;
            padding: 2rem;
            background: white;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        h1 { margin: 0 0 1rem 0; color: #666; }
        p { margin: 0; }
        a { color: #0066cc; text-decoration: none; }
        a:hover { text-decoration: underline; }
    </style>
</head>
<body>
    <div class="error">
        <h1>404 - Not Found</h1>
        <p>The requested file was not found.</p>
        <p><a href="/">← Back to Dec2Bin</a></p>
    </div>
</body>
</html>
    `);
    logRequest(method, url, 404);
}

// Create and start server
const server = createServer(handleRequest);

server.listen(PORT, HOST, () => {
    console.log(`🚀 Dec2Bin Web UI Server`);
    console.log(`📍 http://${HOST}:${PORT}`);
    console.log(`📁 Serving: web/ and dist/`);
    console.log(`⏹️  Press Ctrl+C to stop`);
    console.log('');
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down server...');
    server.close(() => {
        console.log('✅ Server stopped');
        process.exit(0);
    });
});

process.on('SIGTERM', () => {
    console.log('\n👋 Shutting down server...');
    server.close(() => {
        console.log('✅ Server stopped');
        process.exit(0);
    });
});

// Handle server errors
server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use`);
        console.error('   Try a different port: PORT=3001 npm run dev:web');
    } else {
        console.error('❌ Server error:', error.message);
    }
    process.exit(1);
});
