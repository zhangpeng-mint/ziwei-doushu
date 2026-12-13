// Mobile access is public. Device hints are not proof of identity.
export const config = {
  path: "/*",
  onError: "fail",
  rateLimit: {
    windowLimit: 120,
    windowSize: 60,
    aggregateBy: ["ip", "domain"],
  },
};

const encoder = new TextEncoder();
const headers = {
  "Cache-Control": "private, no-store",
  "Content-Type": "text/plain; charset=utf-8",
  "X-Robots-Tag": "noindex, nofollow",
};

async function digest(value) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}

async function serve(request, context) {
  const clean = new Request(request);
  clean.headers.delete("authorization");
  const response = await context.next(clean);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export default async function access(request, context) {
  const agent = request.headers.get("user-agent") || "";
  if (request.headers.get("sec-ch-ua-mobile") === "?1" ||
      /\b(Android|iPhone|iPad|iPod|Mobile|Tablet)\b/i.test(agent)) {
    return serve(request, context);
  }

  const password = Netlify.env.get("SITE_PASSWORD");
  if (!password || password.length < 16) {
    return new Response("网站暂未开放。", { status: 503, headers });
  }

  const auth = request.headers.get("authorization") || "";
  if (auth.length <= 4096 && /^Basic [A-Za-z0-9+/]+=*$/i.test(auth)) {
    let supplied;
    try {
      const bytes = Uint8Array.from(atob(auth.slice(6)), c => c.charCodeAt(0));
      supplied = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      // Invalid credentials receive the same challenge as missing ones.
    }
    if (supplied) {
      const [actual, expected] = await Promise.all([
        digest(supplied), digest("ziwei:" + password),
      ]);
      let difference = 0;
      for (let i = 0; i < expected.length; i++) difference |= actual[i] ^ expected[i];
      if (difference === 0) return serve(request, context);
    }
  }
  return new Response("请使用共享账号和密码登录。", {
    status: 401,
    headers: { ...headers, "WWW-Authenticate": 'Basic realm="Ziwei", charset="UTF-8"' },
  });
}
