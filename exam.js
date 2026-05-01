const http = require('http');
const fs = require('fs');
const os = require('os');
const url = require('url');
const path = require('path');

const PORT = 3000;
const logFile = path.join(__dirname, 'visitors.log');
const backupFile = path.join(__dirname, 'backup.log');

function send(res, status, contentType, data) {
    res.writeHead(status, { 'Content-Type': contentType });
    res.end(data);
}

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const route = parsedUrl.pathname;


    if (req.method === 'GET' && route === '/updateUser') {
        const entry = `Visited at: ${new Date().toISOString()}\n`;

        fs.appendFile(logFile, entry, (err) => {
            if (err) {
                return send(res, 500, 'text/plain', 'Error writing log');
            }
            send(res, 200, 'text/plain', 'Visitor logged successfully');
        });
    }


    else if (req.method === 'GET' && route === '/saveLog') {
        fs.readFile(logFile, 'utf-8', (err, data) => {
            if (err) {
                return send(res, 500, 'text/plain', 'Error reading log');
            }
            send(res, 200, 'text/plain', data);
        });
    }

    else if (req.method === 'POST' && route === '/backup') {
        fs.copyFile(logFile, backupFile, (err) => {
            if (err) {
                return send(res, 500, 'text/plain', 'Error creating backup');
            }
            send(res, 200, 'text/plain', 'Backup created successfully');
        });
    }

    else if (req.method === 'GET' && route === '/clearlog') {
        fs.writeFile(logFile, '', (err) => {
            if (err) {
                return send(res, 500, 'text/plain', 'Error clearing log');
            }
            send(res, 200, 'text/plain', 'Log cleared successfully');
        });
    }

    else if (req.method === 'GET' && route === '/server.info') {
        const info = {
            hostname: os.hostname(),
            platform: os.platform(),
            architecture: os.arch(),
            uptime: os.uptime(),
            totalMemory: os.totalmem(),
            freeMemory: os.freemem(),
            cpuCores: os.cpus().length
        };

        send(res, 200, 'application/json', JSON.stringify(info, null, 2));
    }

    else {
        send(res, 404, 'text/plain', 'Route Not Found');
    }
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});












