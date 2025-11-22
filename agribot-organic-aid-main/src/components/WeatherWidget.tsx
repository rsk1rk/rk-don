import { useState } from "react";
import { Cloud, Droplets, Wind, Eye, Gauge } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface WeatherData {
  location: string;
  country: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  description: string;
  icon: string;
  windSpeed: number;
  pressure: number;
  visibility: number;
}

const WeatherWidget = () => {
  const [pincode, setPincode] = useState("");
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchWeather = async () => {
    if (!pincode) {
      toast({
        title: "Error",
        description: "Please enter a pincode",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('weather-data', {
        body: { pincode, country: 'IN' }
      });

      if (error) throw error;

      if (data.error) {
        throw new Error(data.error);
      }

      setWeatherData(data);
    } catch (error) {
      console.error('Weather fetch error:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch weather data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm" className="gap-2">
          <Cloud className="h-4 w-4" />
          Weather
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>Weather Information</DialogTitle>
          <DialogDescription>
            Enter your pincode to get current weather conditions
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="pincode">Pincode</Label>
            <div className="flex gap-2">
              <Input
                id="pincode"
                type="text"
                placeholder="Enter pincode (e.g., 110001)"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="flex-1"
              />
              <Button onClick={fetchWeather} disabled={loading}>
                {loading ? "Loading..." : "Get Weather"}
              </Button>
            </div>
          </div>

          {weatherData && (
            <Card className="mt-4">
              <CardContent className="p-6 space-y-4">
                <div className="text-center">
                  <h3 className="text-2xl font-bold">{weatherData.location}</h3>
                  <p className="text-sm text-muted-foreground">{weatherData.country}</p>
                </div>

                <div className="flex items-center justify-center gap-4">
                  <img 
                    src={`https://openweathermap.org/img/wn/${weatherData.icon}@2x.png`}
                    alt={weatherData.description}
                    className="w-20 h-20"
                  />
                  <div>
                    <div className="text-4xl font-bold">{weatherData.temperature}°C</div>
                    <p className="text-sm text-muted-foreground capitalize">{weatherData.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div className="flex items-center gap-2">
                    <Droplets className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Humidity</p>
                      <p className="font-medium">{weatherData.humidity}%</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Wind className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Wind Speed</p>
                      <p className="font-medium">{weatherData.windSpeed} m/s</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Gauge className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Pressure</p>
                      <p className="font-medium">{weatherData.pressure} hPa</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Visibility</p>
                      <p className="font-medium">{weatherData.visibility} km</p>
                    </div>
                  </div>
                </div>

                <div className="text-center pt-4 border-t">
                  <p className="text-sm">
                    <span className="text-muted-foreground">Feels like:</span>{" "}
                    <span className="font-medium">{weatherData.feelsLike}°C</span>
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default WeatherWidget;
