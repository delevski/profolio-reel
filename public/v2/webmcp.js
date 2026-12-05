// WebMCP (draft standard): register read-only tools that browser agents can call
// in the visitor's own session. Inert in browsers without document.modelContext.
// Spec: https://github.com/webmachinelearning/webmcp (proposed; document.modelContext
// is the primary surface, navigator.modelContext the trailing fallback).
(function () {
  "use strict";
  try {
    var mc =
      (typeof document !== "undefined" && document.modelContext) ||
      (typeof navigator !== "undefined" && navigator.modelContext);
    if (!mc || typeof mc.registerTool !== "function") return;

    mc.registerTool({
      name: "get-contact-info",
      description:
        "Published contact details for Or Delevski (ORDEL): email, phone, WhatsApp and location, for hiring or project inquiries.",
      inputSchema: { type: "object", properties: {} },
      execute: function () {
        return {
          name: "Or Delevski",
          organization: "ORDEL",
          email: "ordi1985@gmail.com",
          phone: "+972-54-7917154",
          whatsapp: "https://wa.me/972547917154",
          location: "Ramat-Gan, Israel",
          contactPage: "https://ordel.dev/en/contact",
        };
      },
    });

    mc.registerTool({
      name: "get-page-markdown",
      description:
        "Fetch the Markdown representation of the current ordel.dev page (the same content served for Accept: text/markdown).",
      inputSchema: { type: "object", properties: {} },
      execute: function () {
        var path = window.location.pathname.replace(/\/+$/, "");
        var md;
        if (path === "" || path === "/en") md = "/index.md";
        else if (path === "/he") md = "/he/index.md";
        else md = path + ".md";
        return fetch(md, { headers: { Accept: "text/markdown" } }).then(function (r) {
          return r.text();
        });
      },
    });

    mc.registerTool({
      name: "get-site-guide",
      description:
        "Fetch the ordel.dev llms.txt site guide: what the site is for, its pages, and how agents should use them.",
      inputSchema: { type: "object", properties: {} },
      execute: function () {
        return fetch("/llms.txt").then(function (r) {
          return r.text();
        });
      },
    });
  } catch (e) {
    /* WebMCP unavailable or registration rejected - page works without it. */
  }
})();
