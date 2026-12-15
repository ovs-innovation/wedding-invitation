// Package a portable copy that can be opened without a server or network connection.
const fs = require("node:fs");
const path = require("node:path");
const read = file => fs.readFileSync(path.join(__dirname, file));
const mime = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", woff2: "font/woff2", mp3: "audio/mpeg", webm: "audio/webm" };
const html = read("invitation.html").toString()
  .replace('<link rel="stylesheet" href="invitation.css">', () => `<style>\n${read("invitation.css")}</style>`)
  .replace('<script src="invitation.js"></script>', () => `<script>\n${read("invitation.js")}</script>`)
  .replace(/assets\/[\w. ()-]+\.(jpe?g|png|webp|woff2|mp3)/g, (file, ext) =>
    `data:${mime[ext]};base64,${read(file).toString("base64")}`);
fs.writeFileSync(path.join(__dirname, "index.html"), html);
console.log(`Built index.html (${(Buffer.byteLength(html) / 1e6).toFixed(2)} MB)`);
