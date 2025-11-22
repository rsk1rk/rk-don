import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Message {
  role: "user" | "assistant";
  content: string;
  image?: string;
}

// Simple weather simulation based on random conditions
const getWeatherAdvice = () => {
  const conditions = [
    {
      condition: "high humidity",
      advice: "⚠️ High humidity detected. Watch for fungal diseases. Apply neem oil spray in the morning when humidity is lower.",
    },
    {
      condition: "high temperature",
      advice: "🌡️ High temperature alert. Ensure consistent watering and add mulch to retain moisture. Water early morning or evening.",
    },
    {
      condition: "rain forecast",
      advice: "🌧️ Rain expected soon. Avoid spraying treatments now. Wait 24-48 hours after rain for foliar applications.",
    },
    {
      condition: "strong winds",
      advice: "💨 Strong winds predicted. Avoid foliar sprays today. Provide plant support if needed.",
    },
    {
      condition: "favorable",
      advice: "✅ Weather conditions are favorable for treatment application.",
    },
  ];

  // Simulate weather condition
  return conditions[Math.floor(Math.random() * conditions.length)];
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, hasImage, language } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY not configured");
    }

    // Get weather advice
    const weatherInfo = getWeatherAdvice();

    // Language mapping for better AI understanding
    const languageNames: { [key: string]: string } = {
      en: "English",
      hi: "Hindi (हिन्दी)",
      bn: "Bengali (বাংলা)",
      te: "Telugu (తెలుగు)",
      mr: "Marathi (मराठी)",
      ta: "Tamil (தமிழ்)",
      gu: "Gujarati (ગુજરાતી)",
      kn: "Kannada (ಕನ್ನಡ)",
      ml: "Malayalam (മലയാളം)",
      pa: "Punjabi (ਪੰਜਾਬੀ)",
      or: "Odia (ଓଡ଼ିଆ)",
      as: "Assamese (অসমীয়া)",
      ur: "Urdu (اردو)",
    };

    const selectedLanguage = languageNames[language] || "English";

    // Build the system prompt
    const systemPrompt = `You are Agribot, an expert agricultural assistant specialized in organic farming and plant disease identification.

Your expertise:
1. Identify plants and their diseases from descriptions or images
2. Provide ONLY organic treatment solutions (NO chemicals)
3. Give weather-based advice for treatment timing
4. Use simple, farmer-friendly language
5. IMPORTANT: Respond ONLY in ${selectedLanguage}. All your responses must be in ${selectedLanguage}.

Current weather condition: ${weatherInfo.condition}
Weather advice: ${weatherInfo.advice}

Response format (use emojis):
🔍 Disease Name: [Clear identification]
🌱 Symptoms: [Brief description]
🌿 Organic Solution: [Step-by-step treatment]
${weatherInfo.advice}
🛡️ Prevention: [Future care tips]

Keep responses concise (max 200 words). Focus on actionable organic solutions.
Remember: ALWAYS respond in ${selectedLanguage}.`;

    // Prepare messages for API
    const apiMessages = messages.map((msg: Message) => {
      if (msg.role === "user" && msg.image) {
        return {
          role: "user",
          content: [
            {
              type: "text",
              text: msg.content,
            },
            {
              type: "image_url",
              image_url: {
                url: msg.image,
              },
            },
          ],
        };
      }
      return {
        role: msg.role,
        content: msg.content,
      };
    });

    // Call Lovable AI Gateway with vision support
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          ...apiMessages,
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", response.status, errorText);
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    const assistantMessage = data.choices[0].message.content;

    return new Response(
      JSON.stringify({
        response: assistantMessage,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in agribot-chat:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
