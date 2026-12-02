import fs from "fs";

const html = fs.readFileSync(".next/server/app/index.html", "utf8");
const matches = [...html.matchAll(/<script\b[^>]*\stype="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];

if (matches.length === 0) {
  console.error("FAIL: application/ld+json script tag not found!");
  process.exit(1);
}

const schemas = matches.map((match) => JSON.parse(match[1]));
if (schemas.some((schema) => schema["@context"] !== "https://schema.org" || !schema["@type"] || Object.hasOwn(schema, ""))) {
  console.error("FAIL: Expected top-level @context and @type with no empty key");
  process.exit(1);
}

console.log("SUCCESS: JSON-LD parsed validly!");

const org = schemas.find((item) => item["@type"] === "Organization");
if (!org) {
  console.error("FAIL: Organization script not found");
  process.exit(1);
}

console.log("Organization Name:", org.name);
console.log("Organization URL:", org.url);
console.log("Organization Logo:", JSON.stringify(org.logo, null, 2));

const website = schemas.find((item) => item["@type"] === "WebSite");
if (!website || !org["@id"] || website.publisher?.["@id"] !== org["@id"]) {
  console.error("FAIL: WebSite publisher does not reference the Organization");
  process.exit(1);
}

if (org.logo["@type"] !== "ImageObject") {
  console.error("FAIL: logo is not an ImageObject");
  process.exit(1);
}
if (!org.logo.url.startsWith("https://newbhar.com/")) {
  console.error("FAIL: logo.url is not an absolute HTTPS URL");
  process.exit(1);
}
if (org.logo.url !== org.logo.contentUrl) {
  console.error("FAIL: logo.url and logo.contentUrl mismatch");
  process.exit(1);
}
if (org.logo.width !== 512 || org.logo.height !== 512) {
  console.error("FAIL: logo dimensions missing or incorrect");
  process.exit(1);
}

console.log("\nALL SCHEMA VALIDATIONS PASSED CLEANLY!");
