import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Metodo non consentito" });
  }

  try {
    const { imageBase64, styleName, modelName, notes } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: "Nessuna immagine fornita" });
    }

    const prompt =
      `Trasforma il soggetto della foto in una statuetta 3D personalizzata nello stile "${styleName}" (configurazione: ${modelName}). ` +
      `Mostra la statuetta su uno sfondo neutro pulito, con dettagli di scultura e finitura da stampa 3D / vinile collezionabile, mantenendo i tratti distintivi del soggetto. ` +
      (notes ? `Dettagli aggiuntivi: ${notes}.` : "");

    const response = await openai.images.generate({
      model: "gpt-image-1",
      prompt,
      size: "1024x1024",
    });

    const b64 = response.data[0]?.b64_json;
    const url = response.data[0]?.url;

    return res.status(200).json({
      image: b64 ? `data:image/png;base64,${b64}` : url,
    });
  } catch (err) {
    console.error("Errore anteprima AI:", err);
    return res.status(500).json({ error: "Errore durante la generazione dell'anteprima" });
  }
}
