import "dotenv/config";
const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
export async function db(method, query = "", body) {
  if (!url || !key) throw new Error("Database configuration missing");
  const response = await fetch(url + "/rest/v1/tasks?" + query, {
    method,
    signal: AbortSignal.timeout(12000),
    headers: {
      apikey: key,
      ...(key.startsWith("sb_secret_")
        ? {}
        : { Authorization: "Bearer " + key }),
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (!response.ok)
    throw new Error("Database request failed: " + response.status);
  return await response.json();
}
