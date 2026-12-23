import { cacheControl } from "./cache.mjs";
import { seasonAt, themes } from "./seasons.mjs";

const opaqueTag = (tag) => tag.trim().replace(/^W\//, "");

const matches = (header, etag) =>
  header !== null && header.split(",").some((tag) => opaqueTag(tag) === opaqueTag(etag));

const applyTheme = (response, theme) =>
  new HTMLRewriter()
    .on('meta[name="theme-color"]', {
      element: (meta) => {
        const scheme = meta.getAttribute("media")?.includes("dark") ? "dark" : "light";
        meta.setAttribute("content", theme.colors[scheme]);
      },
    })
    .on("head", {
      element: (head) => {
        for (const href of theme.stylesheets) head.append(`<link rel="stylesheet" href="${href}">`, { html: true });
      },
    })
    .transform(response);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const readable = request.method === "GET" || request.method === "HEAD";
    if (url.pathname !== "/" || !readable) return env.ASSETS.fetch(request);

    const upstream = new Headers(request.headers);
    upstream.delete("If-None-Match");
    upstream.delete("If-Modified-Since");
    upstream.delete("Range");
    const page = await env.ASSETS.fetch(new Request(request, { headers: upstream }));
    if (page.status !== 200) return page;

    const now = Date.now();
    const season = seasonAt(now);
    const preview = url.searchParams.get("season");
    const theme = preview === null ? season.theme : Object.hasOwn(themes, preview) ? themes[preview] : null;

    const headers = new Headers(page.headers);
    const etag = `W/"${opaqueTag(headers.get("ETag") ?? "").replaceAll('"', "")}:${theme?.stylesheets.join("+") ?? "default"}"`;
    headers.set("ETag", etag);
    headers.set("Cache-Control", preview === null ? cacheControl(now, season.changesAt) : "no-store");

    if (matches(request.headers.get("If-None-Match"), etag)) return new Response(null, { status: 304, headers });

    const response = new Response(page.body, { status: 200, headers });
    return theme ? applyTheme(response, theme) : response;
  },
};
