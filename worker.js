export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "https://shinepdev-design.github.io",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (request.method !== "POST") {
      return Response.json(
        { error: "Use POST to generate an image." },
        { headers: cors }
      );
    }

    try {
      const body = await request.json();
      const prompt = String(body.prompt || "").trim();

      if (!prompt || prompt.length > 1200) {
        return Response.json(
          { error: "Enter a prompt up to 1200 characters." },
          { status: 400, headers: cors }
        );
      }

      const result = await env.AI.run(
        "@cf/black-forest-labs/flux-1-schnell",
        { prompt }
      );

      return Response.json(
        { image: `data:image/jpeg;base64,${result.image}` },
        { headers: cors }
      );
    } catch (error) {
      return Response.json(
        { error: "Image generation failed.", details: String(error) },
        { status: 500, headers: cors }
      );
    }
  },
};
// redeploy trigger
