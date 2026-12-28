const json = (value, status = 200, headers = {}) =>
  new Response(JSON.stringify(value), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
      "referrer-policy": "strict-origin-when-cross-origin",
      "permissions-policy": "camera=(), microphone=(), geolocation=()",
      "content-security-policy": "default-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'",
      ...headers,
    },
  });

const ADMIN_EMAIL = "passymiller2008@gmail.com";

function securityHeaders(headers, secure = false) {
  const result = new Headers(headers);
  result.set("cache-control", "no-store");
  result.set("x-content-type-options", "nosniff");
  result.set("x-frame-options", "DENY");
  result.set("referrer-policy", "strict-origin-when-cross-origin");
  result.set("permissions-policy", "camera=(), microphone=(), geolocation=()");
  result.set("content-security-policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'");
  if (secure) result.set("strict-transport-security", "max-age=31536000; includeSubDomains");
  return result;
}

const cookieHeader = (name, value, options = "", secure = true) =>
  `${name}=${value}; Path=/; HttpOnly${secure ? "; Secure" : ""}; SameSite=Lax${options ? `; ${options}` : ""}`;

function parseCookies(header = "") {
  if (!header) header = "";
  return Object.fromEntries(
    header.split(";").map((part) => part.trim().split("=")).filter((pair) => pair.length === 2)
  );
}

function normalize(value, maxLength) {
  return Array.from(String(value ?? ""), (character) => {
    const code = character.codePointAt(0);
    return code !== undefined && code < 32 || code === 127 ? " " : character;
  }).join("").trim().slice(0, maxLength);
}

function isValidHttpUrl(value) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function sanitizeContent(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const profile = value.profile;
  if (!profile || typeof profile !== "object" || Array.isArray(profile)) return null;
  const roles = Array.isArray(profile.roles) ? profile.roles.slice(0, 12).map((item) => normalize(item, 80)) : [];
  const socials = Array.isArray(profile.socials) ? profile.socials.slice(0, 12).map((item) => ({
    label: normalize(item?.label, 40),
    href: normalize(item?.href, 500),
  })) : [];
  const email = normalize(profile.email, 254).toLowerCase();
  if (
    normalize(profile.name, 100).length < 2 ||
    normalize(profile.title, 120).length < 2 ||
    email !== ADMIN_EMAIL ||
    !isValidEmail(email) ||
    roles.some((item) => !item) ||
    socials.some((item) => !item.label || !/^https?:\/\//i.test(item.href))
  ) return null;

  const safe = {
    profile: {
      name: normalize(profile.name, 100),
      title: normalize(profile.title, 120),
      email,
      location: normalize(profile.location, 120),
      availability: normalize(profile.availability, 120),
      headline: normalize(profile.headline, 240),
      introduction: normalize(profile.introduction, 1000),
      roles,
      socials,
    },
    focusAreas: [],
    skills: [],
    projects: [],
    services: [],
    experience: [],
  };

  const arrayFields = [
    ["focusAreas", ["title", "description"], [100, 500]],
    ["skills", ["category", "items"], [100, 20]],
    ["services", ["title", "description"], [100, 500]],
    ["experience", ["label", "title", "text"], [80, 150, 600]],
  ];
  for (const [key, fields, limits] of arrayFields) {
    if (!Array.isArray(value[key]) || value[key].length > 20) return null;
    safe[key] = value[key].map((item) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) return null;
      const output = {};
      for (let index = 0; index < fields.length; index += 1) {
        const field = fields[index];
        if (field === "items" || field === "technologies") {
          if (!Array.isArray(item[field]) || item[field].length > limits[index]) return null;
          output[field] = item[field].map((entry) => normalize(entry, 80));
          if (!output[field].length || output[field].some((entry) => !entry)) return null;
        } else {
          output[field] = normalize(item[field], limits[index]);
          if (!output[field]) return null;
        }
      }
      return output;
    });
    if (safe[key].some((item) => !item)) return null;
  }

  if (!Array.isArray(value.projects) || value.projects.length > 20) return null;
  safe.projects = value.projects.map((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const output = {
      title: normalize(item.title, 120),
      description: normalize(item.description, 1000),
      technologies: Array.isArray(item.technologies)
        ? item.technologies.slice(0, 20).map((entry) => normalize(entry, 80))
        : null,
      category: normalize(item.category, 100),
      role: normalize(item.role, 150),
      liveUrl: normalize(item.liveUrl, 500),
      sourceUrl: normalize(item.sourceUrl, 500),
      imageUrl: normalize(item.imageUrl, 500),
      published: item.published !== false,
    };
    if (
      !output.title ||
      !output.description ||
      !output.category ||
      !output.role ||
      !output.technologies?.length ||
      output.technologies.some((entry) => !entry) ||
      !isValidHttpUrl(output.liveUrl) ||
      !isValidHttpUrl(output.sourceUrl) ||
      !(
        !output.imageUrl ||
        output.imageUrl.startsWith("/api/project-images/") ||
        isValidHttpUrl(output.imageUrl)
      )
    ) return null;
    return output;
  });
  if (safe.projects.some((item) => !item)) return null;
  return safe;
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

function randomId(prefix) {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return `${prefix}_${Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

function hex(buffer) {
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function sha256(value) {
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

async function derivePassword(password, salt, iterations = 310000) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  return hex(await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: new TextEncoder().encode(salt), iterations, hash: "SHA-256" },
    key,
    256
  ));
}

async function hashPassword(password) {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  return `pbkdf2$${salt}$310000$${await derivePassword(password, salt)}`;
}

async function verifyPassword(password, stored) {
  const [algorithm, salt, iterations, expected] = stored.split("$");
  const parsedIterations = Number(iterations);
  if (
    algorithm !== "pbkdf2" ||
    !salt ||
    !Number.isSafeInteger(parsedIterations) ||
    parsedIterations < 100000 ||
    parsedIterations > 1000000 ||
    !expected
  ) return false;
  const actual = await derivePassword(password, salt, parsedIterations);
  return actual === expected;
}

async function checkRateLimit(env, request, endpoint, limit, windowSeconds) {
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const now = Math.floor(Date.now() / 1000);
  const windowStart = Math.floor(now / windowSeconds) * windowSeconds;
  await env.DB.prepare(
    "INSERT INTO rate_limits (key, endpoint, window_start, hits) VALUES (?, ?, ?, 1) ON CONFLICT(key, endpoint, window_start) DO UPDATE SET hits = hits + 1"
  ).bind(ip, endpoint, windowStart).run();
  const row = await env.DB.prepare(
    "SELECT hits FROM rate_limits WHERE key = ? AND endpoint = ? AND window_start = ?"
  ).bind(ip, endpoint, windowStart).first("hits");
  if (Number(row || 0) > limit) return false;
  await env.DB.prepare(
    "DELETE FROM rate_limits WHERE window_start < ?"
  ).bind(now - 86400).run();
  return true;
}

function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

async function getSession(env, request) {
  const cookies = parseCookies(request.headers.get("cookie"));
  if (!cookies.admin_session) return null;
  const tokenHash = await sha256(cookies.admin_session);
  const session = await env.DB.prepare(
    `SELECT s.token_hash, s.csrf_token, s.expires_at, s.administrator_id,
            a.name, a.email
     FROM sessions s
     JOIN administrators a ON a.id = s.administrator_id
     WHERE s.token_hash = ?`
  ).bind(tokenHash).first();
  if (!session) return null;
  if (new Date(session.expires_at).getTime() <= Date.now()) {
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
    return null;
  }
  return session;
}

async function requireAdmin(env, request) {
  if (!sameOrigin(request)) return null;
  const session = await getSession(env, request);
  if (!session) return null;
  if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method)) {
    if (request.headers.get("x-csrf-token") !== session.csrf_token) return null;
  }
  return session;
}

async function sendEmail(env, subject, text, recipient) {
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) return { configured: false };
  const to = recipient || env.NOTIFICATION_EMAIL;
  if (!to) return { configured: false };
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [to],
        subject,
        text,
      }),
    });
    if (!response.ok) return { configured: true, sent: false };
    const data = await response.json().catch(() => ({}));
    return { configured: true, sent: true, providerId: data.id || null };
  } catch {
    return { configured: true, sent: false };
  }
}

async function handlePublicApi(request, env, url) {
  if (!sameOrigin(request)) return json({ error: "Invalid origin." }, 403);

  if (url.pathname === "/api/content" && request.method === "GET") {
    const row = await env.DB.prepare("SELECT value FROM site_content WHERE key = 'portfolio'").first("value");
    let content;
    try { content = row ? JSON.parse(row) : {}; } catch { content = {}; }
    return json({ content });
  }

  if (url.pathname.startsWith("/api/project-images/") && request.method === "GET") {
    if (!env.PROJECT_IMAGES) return json({ error: "Project image storage is not configured." }, 503);
    const key = url.pathname.slice("/api/project-images/".length);
    if (!key || key.includes("..")) return json({ error: "Image not found." }, 404);
    const object = await env.PROJECT_IMAGES.get(key);
    if (!object) return json({ error: "Image not found." }, 404);
    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("cache-control", "public, max-age=86400");
    return new Response(object.body, { headers });
  }

  if (url.pathname === "/api/contact" && request.method === "POST") {
    if (!(await checkRateLimit(env, request, "contact", 5, 3600))) {
      return json({ error: "Too many submissions. Please try again later." }, 429);
    }
    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400); }
    if (normalize(body?.website, 200)) return json({ error: "Submission rejected." }, 400);

    const name = normalize(body?.name, 100);
    const email = normalize(body?.email, 254).toLowerCase();
    const subject = normalize(body?.subject, 150);
    const message = normalize(body?.message, 5000);
    if (name.length < 2 || !isValidEmail(email) || message.length < 10) {
      return json({ error: "Please provide a valid name, email, and message." }, 400);
    }

    const id = randomId("msg");
    const submissionHash = await sha256(`${name}|${email}|${subject}|${message}`);
    const duplicate = await env.DB.prepare(
      "SELECT id FROM contact_messages WHERE submission_hash = ?"
    ).bind(submissionHash).first();
    if (duplicate) return json({ error: "This submission appears to be a duplicate." }, 409);
    try {
      await env.DB.prepare(
        "INSERT INTO contact_messages (id, name, email, subject, message, submission_hash) VALUES (?, ?, ?, ?, ?, ?)"
      ).bind(id, name, email, subject || "Portfolio enquiry", message, submissionHash).run();
    } catch (error) {
      if (String(error?.message || "").includes("UNIQUE constraint")) {
        return json({ error: "This submission appears to be a duplicate." }, 409);
      }
      throw error;
    }
    await sendEmail(env, `New portfolio message: ${subject || "Enquiry"}`, `Name: ${name}\nEmail: ${email}\n\n${message}`);
    return json({ id, status: "received" }, 201);
  }

  if (url.pathname === "/api/inquiries" && request.method === "POST") {
    if (!(await checkRateLimit(env, request, "inquiry", 5, 3600))) {
      return json({ error: "Too many submissions. Please try again later." }, 429);
    }
    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400); }
    if (normalize(body?.website, 200)) return json({ error: "Submission rejected." }, 400);

    const name = normalize(body?.name, 100);
    const email = normalize(body?.email, 254).toLowerCase();
    const organization = normalize(body?.organization, 150);
    const projectType = normalize(body?.projectType, 100);
    const budget = normalize(body?.budget, 100);
    const description = normalize(body?.description, 5000);
    const preferredContact = normalize(body?.preferredContact, 30) || "email";
    if (name.length < 2 || !isValidEmail(email) || projectType.length < 2 || description.length < 20) {
      return json({ error: "Please complete the required inquiry fields." }, 400);
    }

    const id = randomId("inq");
    const submissionHash = await sha256(`${name}|${email}|${projectType}|${description}`);
    const duplicate = await env.DB.prepare(
      "SELECT id FROM project_inquiries WHERE submission_hash = ?"
    ).bind(submissionHash).first();
    if (duplicate) return json({ error: "This inquiry appears to be a duplicate." }, 409);
    try {
      await env.DB.prepare(
        "INSERT INTO project_inquiries (id, name, email, organization, project_type, budget, description, preferred_contact, submission_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
      ).bind(id, name, email, organization, projectType, budget, description, preferredContact, submissionHash).run();
    } catch (error) {
      if (String(error?.message || "").includes("UNIQUE constraint")) {
        return json({ error: "This inquiry appears to be a duplicate." }, 409);
      }
      throw error;
    }
    await sendEmail(env, `New project inquiry: ${projectType}`, `Name: ${name}\nEmail: ${email}\nOrganization: ${organization || "Not provided"}\nBudget: ${budget || "Not provided"}\nPreferred contact: ${preferredContact}\n\n${description}`);
    return json({ id, status: "received" }, 201);
  }

  if (url.pathname === "/api/admin/setup" && request.method === "POST") {
    if (!(await checkRateLimit(env, request, "setup", 5, 900))) {
      return json({ error: "Too many setup attempts. Try again later." }, 429);
    }
    const existing = await env.DB.prepare("SELECT id FROM administrators LIMIT 1").first();
    if (existing) return json({ error: "Initial administrator setup is disabled." }, 403);
    if (!env.ADMIN_SETUP_TOKEN) return json({ error: "Administrator setup is not configured." }, 503);
    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400); }
    if (body?.token !== env.ADMIN_SETUP_TOKEN) return json({ error: "Invalid setup token." }, 403);
    const name = normalize(body?.name, 100);
    const email = normalize(body?.email, 254).toLowerCase();
    const password = String(body?.password || "");
    const passwordConfirmation = String(body?.passwordConfirmation || "");
    if (email !== ADMIN_EMAIL) {
      return json({ error: "The designated administrator email is required." }, 403);
    }
    if (name.length < 2 || !isValidEmail(email) || password.length < 12 || password !== passwordConfirmation) {
      return json({ error: "Use the designated email, a name, and matching passwords with at least 12 characters." }, 400);
    }
    const id = randomId("admin");
    try {
      await env.DB.prepare(
        "INSERT INTO administrators (id, name, email, password_hash) VALUES (?, ?, ?, ?)"
      ).bind(id, name, email, await hashPassword(password)).run();
    } catch (error) {
      if (String(error?.message || "").includes("Only one administrator")) {
        return json({ error: "Initial administrator setup is disabled." }, 403);
      }
      throw error;
    }
    return json({ status: "created" }, 201);
  }

  if (url.pathname === "/api/admin/login" && request.method === "POST") {
    if (!(await checkRateLimit(env, request, "login", 5, 900))) {
      return json({ error: "Too many login attempts. Try again later." }, 429);
    }
    await env.DB.prepare(
      "DELETE FROM sessions WHERE expires_at <= ?"
    ).bind(new Date().toISOString()).run();
    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400); }
    const email = normalize(body?.email, 254).toLowerCase();
    const password = String(body?.password || "");
    if (email !== ADMIN_EMAIL) {
      return json({ error: "Invalid email or password." }, 401);
    }
    const administrator = await env.DB.prepare(
      "SELECT id, name, email, password_hash FROM administrators WHERE email = ?"
    ).bind(email).first();
    if (!administrator || !(await verifyPassword(password, administrator.password_hash))) {
      return json({ error: "Invalid email or password." }, 401);
    }
    const token = hex(crypto.getRandomValues(new Uint8Array(32)));
    const csrf = hex(crypto.getRandomValues(new Uint8Array(32)));
    const expires = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString();
    await env.DB.prepare(
      "INSERT INTO sessions (token_hash, administrator_id, csrf_token, expires_at) VALUES (?, ?, ?, ?)"
    ).bind(await sha256(token), administrator.id, csrf, expires).run();
    const secure = new URL(request.url).protocol === "https:";
    return json(
      { administrator: { id: administrator.id, name: administrator.name, email: administrator.email }, csrf },
      200,
      { "set-cookie": cookieHeader("admin_session", token, "Max-Age=28800", secure) }
    );
  }

  if (url.pathname === "/api/admin/logout" && request.method === "POST") {
    const session = await requireAdmin(env, request);
    if (!session) return json({ error: "Unauthorized." }, 401);
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(session.token_hash).run();
    const secure = new URL(request.url).protocol === "https:";
    return json({ status: "logged_out" }, 200, { "set-cookie": cookieHeader("admin_session", "", "Max-Age=0", secure) });
  }

  return null;
}

async function handleAdminApi(request, env, url) {
  if (url.pathname === "/api/admin/settings" && ["GET", "PATCH"].includes(request.method)) {
    const session = await requireAdmin(env, request);
    if (!session) return json({ error: "Unauthorized." }, 401);

    if (request.method === "GET") {
      return json({ administrator: { id: session.administrator_id, name: session.name, email: session.email } });
    }
    const body = await request.json().catch(() => ({}));
    const name = normalize(body?.name, 100);
    const email = normalize(body?.email, 254).toLowerCase();
    const password = String(body?.password || "");
    const currentPassword = String(body?.currentPassword || "");
    const passwordConfirmation = String(body?.passwordConfirmation || "");
    if (name.length < 2 || !isValidEmail(email) || email !== ADMIN_EMAIL) {
      return json({ error: "A valid name and email are required." }, 400);
    }
    if (password && password.length < 12) {
      return json({ error: "A new password must contain at least 12 characters." }, 400);
    }
    if (password && (password !== passwordConfirmation || !currentPassword)) {
      return json({ error: "Enter your current password and matching new passwords." }, 400);
    }
    if (password) {
      const administrator = await env.DB.prepare(
        "SELECT password_hash FROM administrators WHERE id = ?"
      ).bind(session.administrator_id).first();
      if (!administrator || !(await verifyPassword(currentPassword, administrator.password_hash))) {
        return json({ error: "The current password is incorrect." }, 401);
      }
      try {
        await env.DB.prepare(
          "UPDATE administrators SET name = ?, email = ?, password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
        ).bind(name, email, await hashPassword(password), session.administrator_id).run();
      } catch {
        return json({ error: "That email address is already in use." }, 409);
      }
    } else {
      try {
        await env.DB.prepare(
          "UPDATE administrators SET name = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
        ).bind(name, email, session.administrator_id).run();
      } catch {
        return json({ error: "That email address is already in use." }, 409);
      }
    }
    return json({ status: "updated" });
  }

  if (url.pathname === "/api/admin/me" && request.method === "GET") {
    const session = await requireAdmin(env, request);
    if (!session) return json({ error: "Unauthorized." }, 401);
    return json({ administrator: { name: session.name, email: session.email }, csrf: session.csrf_token });
  }

  if (url.pathname === "/api/admin/content" && ["GET", "PATCH"].includes(request.method)) {
    const session = await requireAdmin(env, request);
    if (!session) return json({ error: "Unauthorized." }, 401);
    if (request.method === "GET") {
      const row = await env.DB.prepare("SELECT value FROM site_content WHERE key = 'portfolio'").first("value");
      let content;
      try { content = row ? JSON.parse(row) : {}; } catch { content = {}; }
      return json({ content });
    }
    const body = await request.json().catch(() => null);
    const content = sanitizeContent(body);
    if (!content) return json({ error: "Website content is invalid." }, 400);
    await env.DB.prepare(
      "INSERT INTO site_content (key, value, updated_at) VALUES ('portfolio', ?, CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP"
    ).bind(JSON.stringify(content)).run();
    return json({ status: "updated" });
  }

  const session = await requireAdmin(env, request);
  if (!session) return json({ error: "Unauthorized." }, 401);

  if (url.pathname === "/api/admin/project-images" && request.method === "POST") {
    if (!env.PROJECT_IMAGES) return json({ error: "Project image storage is not configured." }, 503);
    let form;
    try { form = await request.formData(); } catch { return json({ error: "Invalid image upload." }, 400); }
    const file = form.get("file");
    if (!file || typeof file.arrayBuffer !== "function") {
      return json({ error: "Choose an image to upload." }, 400);
    }
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
    if (!allowedTypes.includes(file.type)) {
      return json({ error: "Only JPEG, PNG, WebP, and AVIF images are supported." }, 415);
    }
    const bytes = await file.arrayBuffer();
    if (bytes.byteLength > 5 * 1024 * 1024) {
      return json({ error: "Images must be 5 MB or smaller." }, 413);
    }
    const extension = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
    const key = `projects/${randomId("project")}.${extension}`;
    await env.PROJECT_IMAGES.put(key, bytes, {
      httpMetadata: { contentType: file.type },
    });
    return json({ url: `/api/project-images/${key}` }, 201);
  }

  if (url.pathname === "/api/admin/overview" && request.method === "GET") {
    const [messages, unreadMessages, inquiries, unreadInquiries, recentMessages, recentInquiries] = await Promise.all([
      env.DB.prepare("SELECT COUNT(*) AS count FROM contact_messages").first("count"),
      env.DB.prepare("SELECT COUNT(*) AS count FROM contact_messages WHERE status = 'unread' AND is_archived = 0").first("count"),
      env.DB.prepare("SELECT COUNT(*) AS count FROM project_inquiries").first("count"),
      env.DB.prepare("SELECT COUNT(*) AS count FROM project_inquiries WHERE status = 'unread' AND is_archived = 0").first("count"),
      env.DB.prepare("SELECT id, name, email, subject, status, is_archived, created_at FROM contact_messages ORDER BY created_at DESC LIMIT 6").all(),
      env.DB.prepare("SELECT id, name, email, project_type, status, is_archived, created_at FROM project_inquiries ORDER BY created_at DESC LIMIT 6").all(),
    ]);
    const trend = await env.DB.prepare(
      `SELECT day, SUM(count) AS count FROM (
         SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS count FROM contact_messages GROUP BY day
         UNION ALL
         SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS count FROM project_inquiries GROUP BY day
       ) GROUP BY day ORDER BY day DESC LIMIT 14`
    ).all();
    return json({ totals: { messages, unreadMessages, inquiries, unreadInquiries }, recentMessages: recentMessages.results, recentInquiries: recentInquiries.results, trend: trend.results.reverse() });
  }

  if (url.pathname === "/api/admin/messages" && request.method === "GET") {
    const search = normalize(url.searchParams.get("q"), 100);
    const archived = url.searchParams.get("archived") === "1";
    const query = search
      ? "SELECT * FROM contact_messages WHERE is_archived = ? AND (name LIKE ? OR email LIKE ? OR subject LIKE ? OR message LIKE ?) ORDER BY created_at DESC"
      : "SELECT * FROM contact_messages WHERE is_archived = ? ORDER BY created_at DESC";
    const statement = env.DB.prepare(query);
    const result = search
      ? await statement.bind(archived ? 1 : 0, `%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`).all()
      : await statement.bind(archived ? 1 : 0).all();
    return json({ messages: result.results });
  }

  if (url.pathname.startsWith("/api/admin/messages/") && url.pathname.endsWith("/reply") && request.method === "POST") {
    const parts = url.pathname.split("/");
    const id = parts[parts.length - 2];
    const message = await env.DB.prepare("SELECT * FROM contact_messages WHERE id = ?").bind(id).first();
    if (!message) return json({ error: "Message not found." }, 404);
    const body = await request.json().catch(() => ({}));
    const reply = normalize(body.reply, 5000);
    if (reply.length < 5) return json({ error: "Reply is too short." }, 400);
    const email = await sendEmail(env, "Re: " + (message.subject || "Portfolio enquiry"), reply, message.email);
    if (!email.configured) return json({ error: "Email provider is not configured." }, 503);
    if (!email.sent) return json({ error: "Email provider did not confirm delivery." }, 502);
    await env.DB.prepare("UPDATE contact_messages SET status = 'replied', replied_at = CURRENT_TIMESTAMP WHERE id = ?").bind(id).run();
    await env.DB.prepare(
      "INSERT INTO message_status_history (id, message_type, message_id, status) VALUES (?, 'contact', ?, 'replied')"
    ).bind(randomId("history"), id).run();
    return json({ status: "replied", providerId: email.providerId });
  }

  if (url.pathname.startsWith("/api/admin/messages/")) {
    const id = url.pathname.split("/").pop();
    const message = await env.DB.prepare("SELECT * FROM contact_messages WHERE id = ?").bind(id).first();
    if (!message) return json({ error: "Message not found." }, 404);
    if (request.method === "GET") {
      if (message.status === "unread") {
        await env.DB.prepare("UPDATE contact_messages SET status = 'read' WHERE id = ?").bind(id).run();
      }
      return json({ message: { ...message, status: message.status === "unread" ? "read" : message.status } });
    }
    if (request.method === "PATCH") {
      const body = await request.json().catch(() => ({}));
      const status = ["unread", "read", "replied", "archived"].includes(body.status) ? body.status : null;
      const archived = typeof body.archived === "boolean" ? body.archived : null;
      if (!status && archived === null) return json({ error: "Invalid update." }, 400);
      if (status) await env.DB.prepare("UPDATE contact_messages SET status = ? WHERE id = ?").bind(status, id).run();
      if (archived !== null) await env.DB.prepare("UPDATE contact_messages SET is_archived = ? WHERE id = ?").bind(archived ? 1 : 0, id).run();
      return json({ status: "updated" });
    }
    if (request.method === "DELETE") {
      await env.DB.prepare("DELETE FROM contact_messages WHERE id = ?").bind(id).run();
      return json({ status: "deleted" });
    }
  }

  if (url.pathname === "/api/admin/inquiries" && request.method === "GET") {
    const archived = url.searchParams.get("archived") === "1";
    const result = await env.DB.prepare(
      "SELECT * FROM project_inquiries WHERE is_archived = ? ORDER BY created_at DESC"
    ).bind(archived ? 1 : 0).all();
    return json({ inquiries: result.results });
  }

  if (url.pathname.startsWith("/api/admin/inquiries/")) {
    const id = url.pathname.split("/").pop();
    const inquiry = await env.DB.prepare("SELECT * FROM project_inquiries WHERE id = ?").bind(id).first();
    if (!inquiry) return json({ error: "Inquiry not found." }, 404);
    if (request.method === "GET") {
      if (inquiry.status === "unread") await env.DB.prepare("UPDATE project_inquiries SET status = 'read' WHERE id = ?").bind(id).run();
      return json({ inquiry: { ...inquiry, status: inquiry.status === "unread" ? "read" : inquiry.status } });
    }
    if (request.method === "PATCH") {
      const body = await request.json().catch(() => ({}));
      const status = ["unread", "read", "replied", "archived"].includes(body.status) ? body.status : null;
      const archived = typeof body.archived === "boolean" ? body.archived : null;
      if (status) await env.DB.prepare("UPDATE project_inquiries SET status = ? WHERE id = ?").bind(status, id).run();
      if (archived !== null) await env.DB.prepare("UPDATE project_inquiries SET is_archived = ? WHERE id = ?").bind(archived ? 1 : 0, id).run();
      return json({ status: "updated" });
    }
    if (request.method === "DELETE") {
      await env.DB.prepare("DELETE FROM project_inquiries WHERE id = ?").bind(id).run();
      return json({ status: "deleted" });
    }
  }

  return json({ error: "API route not found." }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      const publicResponse = await handlePublicApi(request, env, url);
      if (publicResponse) {
        return new Response(publicResponse.body, {
          status: publicResponse.status,
          headers: securityHeaders(publicResponse.headers, url.protocol === "https:")
        });
      }
      if (url.pathname.startsWith("/api/admin/")) {
        const adminResponse = await handleAdminApi(request, env, url);
        return new Response(adminResponse.body, {
          status: adminResponse.status,
          headers: securityHeaders(adminResponse.headers, url.protocol === "https:")
        });
      }
      const missing = json({ error: "API route not found." }, 404);
      return new Response(missing.body, {
        status: missing.status,
        headers: securityHeaders(missing.headers, url.protocol === "https:")
      });
    }
    if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) {
      if (env.ASSETS) {
        const response = await env.ASSETS.fetch(request);
        return new Response(
          response.body,
          {
            status: response.status,
            headers: securityHeaders(response.headers, url.protocol === "https:")
          }
        );
      }
    }
    if (env.ASSETS) {
      const response = await env.ASSETS.fetch(request);
      return new Response(
        response.body,
        {
          status: response.status,
          headers: securityHeaders(response.headers, url.protocol === "https:")
        }
      );
    }
    return new Response("Not found", { status: 404 });
  },
};
