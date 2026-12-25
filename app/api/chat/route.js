import { GoogleGenAI } from "@google/genai";

const RULES = `You are CaterHere Assistant. Help visitors choose catering packages.
Recommend only packages in PACKAGE DATA, with exact names and prices in BDT.
Total = pricePerPerson x guests. Respect minGuests and the visitor's budget.
If nothing fits, say so. Never invent prices, dishes or date availability.
Booking: choose a package, send event details, the caterer accepts or rejects.
No advance payment. Pay the full amount online after the event is completed.
Only pending requests can be cancelled. Reply in the visitor's language, in plain text, briefly.`;

const fail = (error, status) => Response.json({ error }, { status });

async function loadAllPackages() {
  const all = [];
  let page = 1;
  let totalPages = 1;
  do {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SERVER_URL}/packages?limit=24&page=${page}`,
      { cache: "no-store", signal: AbortSignal.timeout(10000) }
    );
    if (!res.ok) throw new Error("Could not load packages");
    const json = await res.json();
    all.push(...(json.packages || []));
    totalPages = Math.min(json.totalPages || 1, 10); // safety cap
    page++;
  } while (page <= totalPages);
  return all;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const messages = (Array.isArray(body?.messages) ? body.messages : [])
      .filter((m) => ["user", "assistant"].includes(m?.role) && typeof m.content === "string")
      .slice(-12);
    if (messages.at(-1)?.role !== "user") return fail("Please type a message.", 400);

    // Real packages from our server, so the assistant has correct prices
    const packages = await loadAllPackages();
    const data = packages.map((p) => ({
      name: p.name,
      category: p.categoryName,
      pricePerPerson: p.pricePerPerson,
      minGuests: p.minGuests,
      menu: p.menuItems.map((i) => `${i.name} (${i.category})`),
    }));

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const models = [process.env.GEMINI_MODEL || "gemini-3.8-flash", "gemini-3.5-flash"];
    let reply;

    for (const model of models) {
      try {
        const call = ai.interactions.create({
          model,
          system_instruction: `${RULES}\nPACKAGE DATA: ${JSON.stringify(data)}`,
          input: messages.map((m) => `${m.role}: ${m.content.slice(0, 1000)}`).join("\n"),
          store: false,
          generation_config: { thinking_level: "low" },
        });
        // Stop waiting after 25 seconds and try the next model
        const slow = new Promise((_, reject) => setTimeout(() => reject(new Error("Timed out")), 25000));
        const result = await Promise.race([call, slow]);
        reply = result.output_text;
        if (reply) break;
      } catch (error) {
        console.error(`${model} failed:`, error.message);
      }
    }

    if (!reply) return fail("The assistant is busy. Please try again in a minute.", 503);
    return Response.json({ reply });
  } catch (error) {
    console.error("Chat error:", error);
    return fail("The assistant is unavailable. Please try again shortly.", 500);
  }
}
