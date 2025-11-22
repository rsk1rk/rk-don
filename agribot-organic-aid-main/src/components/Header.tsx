import { Sprout } from "lucide-react";
import FertilizerCalculator from "./FertilizerCalculator";
import WeatherWidget from "./WeatherWidget";

interface HeaderProps {
  language?: string;
}

const Header = ({ language = "English" }: HeaderProps) => {
  return (
    <header className="bg-primary text-primary-foreground py-4 px-6 shadow-lg">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="bg-primary-foreground/10 p-2 rounded-lg">
            <Sprout className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Agribot</h1>
            <p className="text-sm text-primary-foreground/80">Organic Farming Expert</p>
          </div>
        </div>
        <div className="flex gap-2">
          <WeatherWidget />
          <FertilizerCalculator language={language} />
        </div>
      </div>
    </header>
  );
};

export default Header;
