const http = require('http');
const fs = require('fs');
const path = require('path');
const querystring = require('querystring');

const PORT = 3000;

const formFile = path.join(__dirname, 'protectaccess.html');
const resultFile = path.join(__dirname, 'accessresults.txt');

function readFile(file, fallback = '') {
    try {
        return fs.readFileSync(file, 'utf8');
    } catch {
        return fallback;
    }
}

function writeFile(file, content) {
    fs.writeFileSync(file, content, 'utf8');
}

function validName(name) {
    return name.trim() !== '' && !/^\d+$/.test(name);
}

function validPassword(pw) {
    return pw.length >= 10 && /[A-Za-z]/.test(pw) && /\d/.test(pw);
}

function validID(id) {
    return /^(\d{12}|\d{3}-\d{3}-\d{3}-\d{3})$/.test(id);
}

function maskPassword(pw) {
    return pw.replace(/./g, '*');
}

function cleanID(id) {
    return id.replace(/[-.]/g, '');
}

function page(form, heading, cssClass, result) {
    return `
<!DOCTYPE html>
<html>
<head>
<title>Protect Access</title>

<style>
body{
    font-family: Arial, sans-serif;
    background:#e6e6e6;
    padding:15px;
}

fieldset{
    width:390px;
    border:2px solid #333;
    padding:15px;
    background:#e6e6e6;
}

.row{
    margin-bottom:10px;
    display:flex;
    align-items:center;
}

.label{
    width:90px;
    background:#3f6fc0;
    color:white;
    padding:8px;
    border-radius:6px;
    margin-right:15px;
    text-align:left;
    font-size:14px;
}

input[type=text]{
    width:235px;
    height:28px;
    border:none;
    background:#3f6fc0;
    color:white;
    padding-left:8px;
}

input[type=submit]{
    background:#3f6fc0;
    color:white;
    border:none;
    padding:10px 20px;
    border-radius:6px;
    font-size:14px;
    cursor:pointer;
    float:right;
}

.success{
    color:green;
}

.error{
    color:red;
}
</style>

</head>

<body>

${form}

<h1 class="${cssClass}">${heading}</h1>
<p>${result}</p>

</body>
</html>
`;
}

http.createServer((req, res) => {

    if (
   req.method === 'GET' &&
   (req.url === '/' || req.url === '/protectaccess')
) {

        const form = readFile(formFile);
        const result = readFile(resultFile);

        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(page(form, '', '', result));
    }

    else if (req.method === 'POST' && req.url === '/protectaccess') {

        let body = '';

        req.on('data', chunk => {
            body += chunk;
        });

        req.on('end', () => {

            const data = querystring.parse(body);

            const name = data.name || '';
            const pw = data.pw || '';
            const id = data.IDnumber || '';

            const ok =
                validName(name) &&
                validPassword(pw) &&
                validID(id);

            const heading = ok
                ? 'Successful'
                : 'Access Denied Invalid Data';

            const cssClass = ok
                ? 'success'
                : 'error';

            const result =
                name.trim() + ', ' +
                maskPassword(pw) + ', ' +
                cleanID(id);

            writeFile(resultFile, result);

            const form = readFile(formFile);

            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(page(form, heading, cssClass, result));
        });
    }

    else {
        res.writeHead(404);
        res.end('Page not found');
    }

}).listen(PORT);

console.log("Server running on http://localhost:3000");