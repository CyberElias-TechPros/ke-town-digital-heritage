/**
 * Generates the Next.js app-router pages for every SPA route, plus the
 * (social) group layout. One-off migration tool.
 */
const fs = require("fs");
const path = require("path");

/** [nextRouteDir, importPath, component, metadataKey] — metadataKey = PAGE_DATA key or null for a bespoke title. */
const SOCIAL = [
  ["feed", "Feed", "/feed", "Community Feed"],
  ["explore", "Explore", "/explore", "Explore - KE Kingdom"],
  ["notifications", "Notifications", "/notifications", "Notifications - KE Kingdom"],
  ["messages", "Messages", "/messages", "Messages - KE Kingdom"],
  ["groups", "Groups", "/groups", "Groups - KE Kingdom"],
  ["events", "Events", "/events", "Events - KE Kingdom"],
  ["marketplace", "Marketplace", "/marketplace", "Artisan Marketplace - KE Kingdom"],
  ["search", "Search", "/search", "Search - KE Kingdom"],
  ["saved", "SavedPosts", "/saved", "Saved Posts - KE Kingdom"],
  ["activity", "Activity", "/activity", "Activity Feed - KE Kingdom"],
  ["posts", "Posts", "/posts", "Community Posts - KE Kingdom"],
];
const SOCIAL_DYNAMIC = [
  ["messages/[id]", "Chat", "/messages", "Conversation - KE Kingdom"],
  ["groups/[id]", "GroupDetail", "/groups", "Group - KE Kingdom"],
  ["events/[id]", "EventDetail", "/events", "Event - KE Kingdom"],
  ["product/[id]", "Product", "/marketplace", "Product - KE Kingdom"],
];
const SOCIAL_CREATE = [
  ["groups/create", "CreateGroup", "/groups", "Create a Group - KE Kingdom"],
  ["events/create", "CreateEvent", "/events", "Create an Event - KE Kingdom"],
  ["marketplace/create", "CreateListing", "/marketplace", "Create a Listing - KE Kingdom"],
];
const SITE = [
  ["", "Index", "/", "KE Kingdom Digital Heritage - Preserving Kalabari Culture"],
  ["history", "History", "/history", "History & Origins - KE Kingdom"],
  ["culture", "Culture", "/culture", "Culture & Traditions - KE Kingdom"],
  ["gallery", "Gallery", "/gallery", "Gallery - KE Kingdom"],
  ["visit", "Visit", "/visit", "Plan Your Visit - KE Kingdom"],
  ["diaspora", "Diaspora", "/diaspora", "Diaspora Connect - KE Kingdom"],
  ["environment", "Environment", "/environment", "Environment - KE Kingdom"],
  ["contact", "Contact", "/contact", "Contact Us - KE Kingdom"],
  ["login", "Login", "/login", "Login - KE Kingdom"],
  ["register", "Register", "/register", "Register - KE Kingdom"],
  ["forgot-password", "ForgotPassword", "/forgot-password", "Reset Password - KE Kingdom"],
  ["timeline", "Timeline", "/timeline", "Historical Timeline - KE Kingdom"],
  ["elder-stories", "ElderStories", "/elder-stories", "Elder Stories Archive - KE Kingdom"],
  ["virtual-tours", "VirtualTours", "/virtual-tours", "Virtual Tours - KE Kingdom"],
  ["digital-skills", "DigitalSkills", "/digital-skills", "Digital Skills - KE Kingdom"],
  ["profile", "Profile", "/profile", "Profile - KE Kingdom"],
  ["cart", "Cart", "/cart", "Shopping Cart - KE Kingdom"],
  ["checkout", "Checkout", "/checkout", "Checkout - KE Kingdom"],
  ["orders", "Orders", "/orders", "My Orders - KE Kingdom"],
  ["seller", "Seller", "/seller", "Seller Dashboard - KE Kingdom"],
  ["settings", "Settings", "/settings", "Settings - KE Kingdom"],
  ["admin", "Admin", "/admin", "Admin Console - KE Kingdom"],
];
const SITE_DYNAMIC = [
  ["profile/[username]", "Profile", "/profile", "Profile - KE Kingdom"],
  ["orders/[id]", "OrderDetail", "/orders", "Order - KE Kingdom"],
];

function routeFile(dir, importName, metaPath, title, social) {
  const metaExpr = `routeMetadata(${JSON.stringify(metaPath)}, { title: ${JSON.stringify(title)} })`;
  return `import type { Metadata } from "next";
import ${importName} from "@/views/${importName}";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = ${metaExpr};

export default function ${importName}Route() {
  return <${importName} />;
}
`;
}

function write(base, relDir, importName, metaPath, title, social) {
  const dir = path.join("src/app", base, relDir);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "page.tsx"), routeFile(relDir, importName, metaPath, title, social));
}

for (const [rel, comp, metaPath, title] of SITE) write("(site)", rel, comp, metaPath, title);
for (const [rel, comp, metaPath, title] of SITE_DYNAMIC) write("(site)", rel, comp, metaPath, title);
for (const [rel, comp, metaPath, title] of [...SOCIAL, ...SOCIAL_CREATE, ...SOCIAL_DYNAMIC])
  write("(social)", rel, comp, metaPath, title);

fs.mkdirSync("src/app/(social)", { recursive: true });
fs.writeFileSync(
  "src/app/(social)/layout.tsx",
  `import SocialMediaLayout from "@/components/SocialMediaLayout";

export default function SocialLayout({ children }: { children: React.ReactNode }) {
  return <SocialMediaLayout>{children}</SocialMediaLayout>;
}
`,
);

fs.mkdirSync("src/app", { recursive: true });
fs.writeFileSync(
  "src/app/not-found.tsx",
  `import type { Metadata } from "next";
import NotFound from "@/views/NotFound";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/404", { title: "Page Not Found - KE Kingdom" });

export default function NotFoundRoute() {
  return <NotFound />;
}
`,
);

const total = SITE.length + SITE_DYNAMIC.length + SOCIAL.length + SOCIAL_CREATE.length + SOCIAL_DYNAMIC.length;
console.log(`generated ${total} page routes + (social) layout + not-found`);
