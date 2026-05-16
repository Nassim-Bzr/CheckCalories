import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ─── Open Food Facts ────────────────────────────────────────────────────────

interface OFFProduct {
  product_name?: string;
  nutriments?: {
    "energy-kcal_100g"?: number;
    proteins_100g?: number;
    carbohydrates_100g?: number;
    fat_100g?: number;
  };
  product_quantity?: string;
}

interface NutritionItem {
  name: string;
  quantity_g: number;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  source?: "off" | "ai";
}

async function searchOpenFoodFacts(query: string): Promise<NutritionItem | null> {
  try {
    const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=5&lc=fr&cc=fr`;
    const res = await fetch(url, {
      headers: { "User-Agent": "CoachCalories/1.0 (nassimbzr78@gmail.com)" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const data = await res.json();

    // Pick first product with nutritional data
    const products: OFFProduct[] = data.products ?? [];
    const product = products.find(
      (p) =>
        p.nutriments?.["energy-kcal_100g"] != null &&
        p.nutriments?.proteins_100g != null
    );
    if (!product || !product.nutriments) return null;

    const n = product.nutriments;
    const kcalPer100 = n["energy-kcal_100g"] ?? 0;
    const proteinPer100 = n.proteins_100g ?? 0;
    const carbsPer100 = n.carbohydrates_100g ?? 0;
    const fatPer100 = n.fat_100g ?? 0;

    // Try to extract portion size from product (default 100g)
    const qty = parseFloat(product.product_quantity ?? "100") || 100;
    const ratio = qty / 100;

    return {
      name: product.product_name ?? query,
      quantity_g: qty,
      calories: Math.round(kcalPer100 * ratio * 10) / 10,
      protein_g: Math.round(proteinPer100 * ratio * 10) / 10,
      carbs_g: Math.round(carbsPer100 * ratio * 10) / 10,
      fat_g: Math.round(fatPer100 * ratio * 10) / 10,
      source: "off",
    };
  } catch {
    return null;
  }
}

// ─── Claude — extrait les noms + quantités du repas décrit ──────────────────

const PARSE_PROMPT = `Tu es un assistant nutritionnel. L'utilisateur décrit un repas.
Retourne UNIQUEMENT un JSON valide listant chaque aliment/produit distinct avec sa quantité estimée en grammes.
Si un produit a une marque ou un nom précis, conserve-le exactement.

Format :
{
  "items": [
    { "name": "nom exact du produit ou aliment", "quantity_g": 250 }
  ]
}

Règles :
- Un sandwich = 1 item, une salade riz provençale Carrefour = 1 item
- Si la quantité n'est pas précisée, estime une portion réaliste
- Ne retourne que le JSON, rien d'autre`;

const NUTRITION_PROMPT = `Tu es un expert en nutrition. Retourne UNIQUEMENT un JSON valide.

Pour chaque item fourni, donne les valeurs nutritionnelles pour la quantité indiquée.
Si tu vois une étiquette nutritionnelle en photo, utilise EXACTEMENT les valeurs indiquées.

Format :
{
  "items": [
    {
      "name": "nom",
      "quantity_g": 250,
      "calories": 302,
      "protein_g": 11.2,
      "carbs_g": 42.5,
      "fat_g": 8.7
    }
  ],
  "total": {
    "calories": 302,
    "protein_g": 11.2,
    "carbs_g": 42.5,
    "fat_g": 8.7
  }
}

Sois précis. Ne retourne que le JSON.`;

// ─── Main handler ────────────────────────────────────────────────────────────

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const contentType = request.headers.get("content-type") ?? "";

  let description = "";
  let imageBase64: string | null = null;
  let imageMediaType: "image/jpeg" | "image/png" | "image/gif" | "image/webp" = "image/jpeg";

  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    description = (form.get("description") as string) ?? "";
    const file = form.get("image") as File | null;
    if (file) {
      const buffer = await file.arrayBuffer();
      imageBase64 = Buffer.from(buffer).toString("base64");
      const mime = file.type as typeof imageMediaType;
      if (["image/jpeg", "image/png", "image/gif", "image/webp"].includes(mime)) {
        imageMediaType = mime;
      }
    }
  } else {
    const body = await request.json();
    description = body.description ?? "";
  }

  if (!description.trim() && !imageBase64) {
    return NextResponse.json({ error: "Description ou image requise" }, { status: 400 });
  }

  // ── STEP 1 : Extract item list from description or image ──────────────────
  type TextBlock = { type: "text"; text: string };
  type ImageBlock = { type: "image"; source: { type: "base64"; media_type: typeof imageMediaType; data: string } };
  type ContentBlock = TextBlock | ImageBlock;

  let parsedItems: { name: string; quantity_g: number }[] = [];

  if (imageBase64) {
    // For image: ask Claude to read the label AND parse items in one shot
    const imageContent: ContentBlock[] = [
      { type: "image", source: { type: "base64", media_type: imageMediaType, data: imageBase64 } },
      {
        type: "text",
        text: `Voici une photo d'un aliment ou d'une étiquette nutritionnelle.${description ? ` Contexte : ${description}` : ""}
Identifie le(s) produit(s) et leurs quantités. Retourne UNIQUEMENT ce JSON :
{ "items": [ { "name": "nom exact du produit", "quantity_g": 100 } ] }`,
      },
    ];

    try {
      const msg = await client.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 512,
        messages: [{ role: "user", content: imageContent }],
      });
      const text = msg.content[0].type === "text" ? msg.content[0].text : "";
      const match = text.match(/\{[\s\S]*\}/);
      if (match) parsedItems = JSON.parse(match[0]).items ?? [];
    } catch {
      parsedItems = [];
    }
  } else {
    // For text: parse items
    try {
      const msg = await client.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 512,
        system: PARSE_PROMPT,
        messages: [{ role: "user", content: description }],
      });
      const text = msg.content[0].type === "text" ? msg.content[0].text : "";
      const match = text.match(/\{[\s\S]*\}/);
      if (match) parsedItems = JSON.parse(match[0]).items ?? [];
    } catch {
      parsedItems = [];
    }
  }

  // ── STEP 2 : Search Open Food Facts for each item ─────────────────────────
  const resolvedItems: NutritionItem[] = [];
  const unresolved: { name: string; quantity_g: number }[] = [];

  await Promise.all(
    parsedItems.map(async (item) => {
      const found = await searchOpenFoodFacts(item.name);
      if (found) {
        // Scale to the actual quantity requested
        const ratio = item.quantity_g / found.quantity_g;
        resolvedItems.push({
          name: found.name,
          quantity_g: item.quantity_g,
          calories: Math.round(found.calories * ratio * 10) / 10,
          protein_g: Math.round(found.protein_g * ratio * 10) / 10,
          carbs_g: Math.round(found.carbs_g * ratio * 10) / 10,
          fat_g: Math.round(found.fat_g * ratio * 10) / 10,
          source: "off",
        });
      } else {
        unresolved.push(item);
      }
    })
  );

  // ── STEP 3 : Claude fallback for unresolved items (or image label values) ──
  let aiItems: NutritionItem[] = [];

  const needsAI = unresolved.length > 0 || (imageBase64 && resolvedItems.length === 0);

  if (needsAI) {
    type AIContent = ContentBlock;
    const aiContent: AIContent[] = [];

    if (imageBase64) {
      aiContent.push({ type: "image", source: { type: "base64", media_type: imageMediaType, data: imageBase64 } });
    }

    const aiText = imageBase64
      ? `Lis les valeurs nutritionnelles sur cette étiquette et retourne le JSON complet.`
      : `Voici des aliments non trouvés en base de données. Estime leurs valeurs nutritionnelles précisément :
${unresolved.map((i) => `- ${i.name} (${i.quantity_g}g)`).join("\n")}`;

    aiContent.push({ type: "text", text: aiText });

    try {
      const msg = await client.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 1024,
        system: NUTRITION_PROMPT,
        messages: [{ role: "user", content: aiContent }],
      });
      const text = msg.content[0].type === "text" ? msg.content[0].text : "";
      const match = text.match(/\{[\s\S]*\}/);
      if (match) {
        const parsed = JSON.parse(match[0]);
        aiItems = (parsed.items ?? []).map((i: NutritionItem) => ({ ...i, source: "ai" as const }));
      }
    } catch {
      aiItems = [];
    }
  }

  // ── STEP 4 : Merge & compute totals ──────────────────────────────────────
  const allItems: NutritionItem[] = [...resolvedItems, ...aiItems];

  // If nothing at all, return error
  if (allItems.length === 0) {
    return NextResponse.json({ error: "Impossible d'analyser ce repas." }, { status: 422 });
  }

  const total = allItems.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein_g: acc.protein_g + item.protein_g,
      carbs_g: acc.carbs_g + item.carbs_g,
      fat_g: acc.fat_g + item.fat_g,
    }),
    { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 }
  );

  // Round totals
  total.calories = Math.round(total.calories * 10) / 10;
  total.protein_g = Math.round(total.protein_g * 10) / 10;
  total.carbs_g = Math.round(total.carbs_g * 10) / 10;
  total.fat_g = Math.round(total.fat_g * 10) / 10;

  return NextResponse.json({
    items: allItems,
    total,
    sources: {
      off: resolvedItems.length,
      ai: aiItems.length,
    },
  });
}
