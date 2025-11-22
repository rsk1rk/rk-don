import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { pincode, country = 'IN' } = await req.json();
    const apiKey = Deno.env.get('OPENWEATHER_API_KEY');

    if (!apiKey) {
      throw new Error('OPENWEATHER_API_KEY is not configured');
    }

    if (!pincode) {
      throw new Error('Pincode is required');
    }

    console.log(`Fetching weather for pincode: ${pincode}, country: ${country}`);

    // Get coordinates from pincode using OpenWeather Geocoding API
    const geoUrl = `https://api.openweathermap.org/geo/1.0/zip?zip=${pincode},${country}&appid=${apiKey}`;
    const geoResponse = await fetch(geoUrl);
    
    if (!geoResponse.ok) {
      console.error('Geocoding error:', await geoResponse.text());
      throw new Error('Invalid pincode or location not found');
    }

    const geoData = await geoResponse.json();
    console.log('Geocoding data:', geoData);

    // Get weather data using coordinates
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${geoData.lat}&lon=${geoData.lon}&appid=${apiKey}&units=metric`;
    const weatherResponse = await fetch(weatherUrl);

    if (!weatherResponse.ok) {
      console.error('Weather API error:', await weatherResponse.text());
      throw new Error('Failed to fetch weather data');
    }

    const weatherData = await weatherResponse.json();
    console.log('Weather data fetched successfully');

    const formattedData = {
      location: geoData.name || 'Unknown',
      country: geoData.country || country,
      temperature: Math.round(weatherData.main.temp),
      feelsLike: Math.round(weatherData.main.feels_like),
      humidity: weatherData.main.humidity,
      description: weatherData.weather[0].description,
      icon: weatherData.weather[0].icon,
      windSpeed: weatherData.wind.speed,
      pressure: weatherData.main.pressure,
      visibility: weatherData.visibility / 1000, // Convert to km
    };

    return new Response(JSON.stringify(formattedData), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in weather-data function:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      }), 
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
