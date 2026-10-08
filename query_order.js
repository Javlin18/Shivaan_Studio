const { ConvexHttpClient } = require("convex/browser");
const client = new ConvexHttpClient("https://knowing-cassowary-854.convex.cloud");

async function main() {
  const data = await client.query("admin:getOrderDetailsAdmin", { orderId: "jh79g37pgmxcam303xeynscv9d8ftbgg" });
  console.log(JSON.stringify(data, null, 2));
}
main().catch(console.error);
