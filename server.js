const http = require("http");
const fs = require("fs");
const path = require("path");

const port = Number(process.env.PORT) || 4173;
const dataFile = path.join(__dirname, "data.json");
const publicFiles = new Set([
  "/", "/index.html", "/styles.css", "/app.js", "/manifest.webmanifest", "/app-icon.svg", "/sw.js"
]);

const defaultData = {
  users: [],
  moderators: [
    { id: 1, name: "أحمد محمد", permission: "إضافة وحذف", status: "نشط" },
    { id: 2, name: "سالم أحمد", permission: "إضافة وتعديل", status: "نشط" }
  ],
  media: [
    { id: 1, title: "محاضرة: حسن الظن بالله", type: "صوتي", duration: "32 دقيقة" },
    { id: 2, title: "خطبة الجمعة - واجب العون والإصلاح", type: "فيديو", duration: "45 دقيقة" },
    { id: 3, title: "فعالية توزيع وجبات إفطار الصائم", type: "صور", duration: "18 صورة" }
  ],
  prayerTimes: [
    { name: "الفجر", adhan: "04:51", iqamah: "05:11" },
    { name: "الظهر", adhan: "11:54", iqamah: "12:14" },
    { name: "العصر", adhan: "15:48", iqamah: "16:08" },
    { name: "المغرب", adhan: "17:39", iqamah: "17:44" },
    { name: "العشاء", adhan: "19:05", iqamah: "19:25" }
  ],
  settings: {
    mosqueName: "حلقات مسجد الفجير",
    location: "سيئون - حي القرن",
    timezone: "Asia/Aden"
  }
};

function readData() {
  try {
    return JSON.parse(fs.readFileSync(dataFile, "utf8"));
  } catch {
    fs.writeFileSync(dataFile, JSON.stringify(defaultData, null, 2));
    return structuredClone(defaultData);
  }
}

function writeData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

function sendJson(response, status, value) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(value));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", chunk => {
      body += chunk;
      if (body.length > 10 * 1024 * 1024) {
        reject(new Error("Body too large"));
        request.destroy();
      }
    });
    request.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
  });
}

async function handleApi(request, response, pathname) {
  const data = readData();
  const segments = pathname.split("/").filter(Boolean);

  if (request.method === "GET" && pathname === "/api/data") {
    return sendJson(response, 200, data);
  }

  if (request.method === "POST" && pathname === "/api/login") {
    const body = await readJson(request);
    const users = data.users;
    let user = users.find(item => item.email === body.email);
    if (!user) {
      user = {
        id: users.length + 1,
        name: body.name || "مستخدم",
        email: body.email || "",
        role: "moderator",
        createdAt: new Date().toISOString()
      };
      users.push(user);
    } else {
      user.role = "moderator";
      user.name = body.name || user.name;
    }
    writeData(data);
    return sendJson(response, 200, { user });
  }

  if (request.method === "PUT" && pathname === "/api/prayer-times") {
    data.prayerTimes = await readJson(request);
    writeData(data);
    return sendJson(response, 200, data.prayerTimes);
  }

  if (segments[1] === "moderators") {
    if (request.method === "POST") {
      const body = await readJson(request);
      const moderator = { id: Date.now(), status: "نشط", ...body };
      data.moderators.push(moderator);
      writeData(data);
      return sendJson(response, 201, moderator);
    }
    if (request.method === "DELETE") {
      const id = Number(segments[2]);
      data.moderators = data.moderators.filter(item => item.id !== id);
      writeData(data);
      return sendJson(response, 200, data.moderators);
    }
  }

  if (segments[1] === "media") {
    if (request.method === "POST") {
      const body = await readJson(request);
      const item = { id: Date.now(), ...body };
      data.media.push(item);
      writeData(data);
      return sendJson(response, 201, item);
    }
    if (request.method === "DELETE") {
      const id = Number(segments[2]);
      data.media = data.media.filter(item => item.id !== id);
      writeData(data);
      return sendJson(response, 200, data.media);
    }
  }

  return sendJson(response, 404, { error: "Not found" });
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
  try {
    if (url.pathname.startsWith("/api/")) {
      await handleApi(request, response, url.pathname);
      return;
    }

    const relativePath = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    if (!publicFiles.has(url.pathname)) {
      response.writeHead(404);
      return response.end("Not found");
    }
    const filePath = path.join(__dirname, relativePath);
    fs.readFile(filePath, (error, content) => {
      if (error) {
        response.writeHead(404);
        return response.end("Not found");
      }
      const type = relativePath.endsWith(".css") ? "text/css" :
        relativePath.endsWith(".js") ? "text/javascript" :
        relativePath.endsWith(".webmanifest") ? "application/manifest+json" :
        relativePath.endsWith(".svg") ? "image/svg+xml" : "text/html";
      response.writeHead(200, { "Content-Type": `${type}; charset=utf-8` });
      response.end(content);
    });
  } catch (error) {
    sendJson(response, 400, { error: error.message });
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Masjid app running on http://localhost:${port}`);
});
