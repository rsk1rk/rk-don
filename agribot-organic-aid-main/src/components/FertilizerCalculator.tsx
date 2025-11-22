import { useState } from "react";
import { Calculator } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

interface FertilizerRecommendation {
  name: string;
  quantity: string;
  timing: string;
}

const cropFertilizerData: Record<string, { baseRate: number; fertilizers: FertilizerRecommendation[] }> = {
  rice: {
    baseRate: 1, // per acre
    fertilizers: [
      { name: "Farmyard Manure (FYM)", quantity: "5-6 tons", timing: "Before planting" },
      { name: "Neem Cake", quantity: "200 kg", timing: "At transplanting" },
      { name: "Vermicompost", quantity: "1 ton", timing: "Before planting" },
    ]
  },
  wheat: {
    baseRate: 1,
    fertilizers: [
      { name: "Farmyard Manure (FYM)", quantity: "4-5 tons", timing: "Before sowing" },
      { name: "Compost", quantity: "2.5 tons", timing: "Before sowing" },
      { name: "Bone Meal", quantity: "100 kg", timing: "At sowing" },
    ]
  },
  vegetables: {
    baseRate: 1,
    fertilizers: [
      { name: "Farmyard Manure (FYM)", quantity: "10-12 tons", timing: "Before planting" },
      { name: "Vermicompost", quantity: "2 tons", timing: "Before planting" },
      { name: "Neem Cake", quantity: "250 kg", timing: "During growth" },
    ]
  },
  pulses: {
    baseRate: 1,
    fertilizers: [
      { name: "Farmyard Manure (FYM)", quantity: "3-4 tons", timing: "Before sowing" },
      { name: "Compost", quantity: "2 tons", timing: "Before sowing" },
      { name: "Rock Phosphate", quantity: "80 kg", timing: "At sowing" },
    ]
  },
  fruits: {
    baseRate: 1,
    fertilizers: [
      { name: "Farmyard Manure (FYM)", quantity: "15-20 tons", timing: "Annually" },
      { name: "Vermicompost", quantity: "3 tons", timing: "Split application" },
      { name: "Neem Cake", quantity: "300 kg", timing: "Quarterly" },
    ]
  },
};

const translations: Record<string, any> = {
  English: {
    title: "Organic Fertilizer Calculator",
    description: "Calculate organic fertilizer requirements based on your land area and crop type",
    landArea: "Land Area",
    cropType: "Crop Type",
    calculate: "Calculate",
    recommended: "Recommended Organic Fertilizers:",
    quantity: "Quantity:",
    application: "Application:",
    note: "* These are general recommendations. Adjust based on soil testing and specific crop variety.",
    enterArea: "Enter area",
    selectCrop: "Select crop type",
    acres: "Acres",
    hectares: "Hectares",
    crops: {
      rice: "Rice",
      wheat: "Wheat",
      vegetables: "Vegetables",
      pulses: "Pulses",
      fruits: "Fruits"
    }
  },
  Hindi: {
    title: "जैविक उर्वरक कैलकुलेटर",
    description: "अपनी भूमि क्षेत्र और फसल प्रकार के आधार पर जैविक उर्वरक की आवश्यकताओं की गणना करें",
    landArea: "भूमि क्षेत्र",
    cropType: "फसल का प्रकार",
    calculate: "गणना करें",
    recommended: "अनुशंसित जैविक उर्वरक:",
    quantity: "मात्रा:",
    application: "उपयोग:",
    note: "* ये सामान्य सिफारिशें हैं। मिट्टी परीक्षण और विशिष्ट फसल किस्म के आधार पर समायोजित करें।",
    enterArea: "क्षेत्र दर्ज करें",
    selectCrop: "फसल प्रकार चुनें",
    acres: "एकड़",
    hectares: "हेक्टेयर",
    crops: {
      rice: "धान",
      wheat: "गेहूं",
      vegetables: "सब्जियां",
      pulses: "दालें",
      fruits: "फल"
    }
  },
  Marathi: {
    title: "सेंद्रिय खत कॅल्क्युलेटर",
    description: "तुमच्या जमिनीच्या क्षेत्रफळ आणि पीक प्रकारावर आधारित सेंद्रिय खताची आवश्यकता मोजा",
    landArea: "जमीन क्षेत्र",
    cropType: "पीक प्रकार",
    calculate: "गणना करा",
    recommended: "शिफारस केलेले सेंद्रिय खते:",
    quantity: "प्रमाण:",
    application: "वापर:",
    note: "* या सामान्य शिफारसी आहेत. मातीची चाचणी आणि विशिष्ट पीक प्रकारानुसार समायोजित करा।",
    enterArea: "क्षेत्र प्रविष्ट करा",
    selectCrop: "पीक प्रकार निवडा",
    acres: "एकर",
    hectares: "हेक्टर",
    crops: {
      rice: "तांदूळ",
      wheat: "गहू",
      vegetables: "भाज्या",
      pulses: "डाळी",
      fruits: "फळे"
    }
  },
  Gujarati: {
    title: "કાર્બનિક ખાતર કેલ્ક્યુલેટર",
    description: "તમારા જમીન વિસ્તાર અને પાક પ્રકાર પર આધારિત કાર્બનિક ખાતરની જરૂરિયાતોની ગણતરી કરો",
    landArea: "જમીન વિસ્તાર",
    cropType: "પાક પ્રકાર",
    calculate: "ગણતરી કરો",
    recommended: "ભલામણ કરેલ કાર્બનિક ખાતરો:",
    quantity: "જથ્થો:",
    application: "ઉપયોગ:",
    note: "* આ સામાન્ય ભલામણો છે. માટી પરીક્ષણ અને વિશિષ્ટ પાક પ્રકાર પર આધારિત ગોઠવો।",
    enterArea: "વિસ્તાર દાખલ કરો",
    selectCrop: "પાક પ્રકાર પસંદ કરો",
    acres: "એકર",
    hectares: "હેક્ટર",
    crops: {
      rice: "ચોખા",
      wheat: "ઘઉં",
      vegetables: "શાકભાજી",
      pulses: "કઠોળ",
      fruits: "ફળો"
    }
  },
  Bengali: {
    title: "জৈব সার ক্যালকুলেটর",
    description: "আপনার জমির এলাকা এবং ফসলের ধরন অনুযায়ী জৈব সারের প্রয়োজনীয়তা গণনা করুন",
    landArea: "জমির এলাকা",
    cropType: "ফসলের ধরন",
    calculate: "গণনা করুন",
    recommended: "প্রস্তাবিত জৈব সার:",
    quantity: "পরিমাণ:",
    application: "প্রয়োগ:",
    note: "* এগুলি সাধারণ সুপারিশ। মাটি পরীক্ষা এবং নির্দিষ্ট ফসলের জাত অনুযায়ী সামঞ্জস্য করুন।",
    enterArea: "এলাকা লিখুন",
    selectCrop: "ফসলের ধরন নির্বাচন করুন",
    acres: "একর",
    hectares: "হেক্টর",
    crops: {
      rice: "ধান",
      wheat: "গম",
      vegetables: "সবজি",
      pulses: "ডাল",
      fruits: "ফল"
    }
  },
  Tamil: {
    title: "இயற்கை உரக் கணிப்பான்",
    description: "உங்கள் நிலப்பரப்பு மற்றும் பயிர் வகையின் அடிப்படையில் இயற்கை உர தேவைகளைக் கணக்கிடுங்கள்",
    landArea: "நில பரப்பு",
    cropType: "பயிர் வகை",
    calculate: "கணக்கிடு",
    recommended: "பரிந்துரைக்கப்பட்ட இயற்கை உரங்கள்:",
    quantity: "அளவு:",
    application: "பயன்பாடு:",
    note: "* இவை பொதுவான பரிந்துரைகள். மண் பரிசோதனை மற்றும் குறிப்பிட்ட பயிர் வகையின் அடிப்படையில் சரிசெய்யவும்।",
    enterArea: "பரப்பளவை உள்ளிடவும்",
    selectCrop: "பயிர் வகையைத் தேர்ந்தெடுக்கவும்",
    acres: "ஏக்கர்",
    hectares: "ஹெக்டேர்",
    crops: {
      rice: "நெல்",
      wheat: "கோதுமை",
      vegetables: "காய்கறிகள்",
      pulses: "பருப்பு வகைகள்",
      fruits: "பழங்கள்"
    }
  },
  Telugu: {
    title: "సేంద్రీయ ఎరువుల కాలిక్యులేటర్",
    description: "మీ భూమి విస్తీర్ణం మరియు పంట రకం ఆధారంగా సేంద్రీయ ఎరువుల అవసరాలను లెక్కించండి",
    landArea: "భూమి విస్తీర్ణం",
    cropType: "పంట రకం",
    calculate: "లెక్కించు",
    recommended: "సిఫార్సు చేయబడిన సేంద్రీయ ఎరువులు:",
    quantity: "పరిమాణం:",
    application: "ఉపయోగం:",
    note: "* ఇవి సాధారణ సిఫార్సులు. నేల పరీక్ష మరియు నిర్దిష్ట పంట రకం ఆధారంగా సర్దుబాటు చేయండి।",
    enterArea: "విస్తీర్ణం నమోదు చేయండి",
    selectCrop: "పంట రకాన్ని ఎంచుకోండి",
    acres: "ఎకరాలు",
    hectares: "హెక్టార్లు",
    crops: {
      rice: "వరి",
      wheat: "గోధుమ",
      vegetables: "కూరగాయలు",
      pulses: "పప్పు ధాన్యాలు",
      fruits: "పండ్లు"
    }
  },
  Kannada: {
    title: "ಸಾವಯವ ಗೊಬ್ಬರ ಲೆಕ್ಕಪತ್ರ",
    description: "ನಿಮ್ಮ ಭೂಮಿ ವಿಸ್ತೀರ್ಣ ಮತ್ತು ಬೆಳೆ ಪ್ರಕಾರದ ಆಧಾರದ ಮೇಲೆ ಸಾವಯವ ಗೊಬ್ಬರ ಅಗತ್ಯಗಳನ್ನು ಲೆಕ್ಕ ಮಾಡಿ",
    landArea: "ಭೂಮಿ ವಿಸ್ತೀರ್ಣ",
    cropType: "ಬೆಳೆ ಪ್ರಕಾರ",
    calculate: "ಲೆಕ್ಕ ಮಾಡಿ",
    recommended: "ಶಿಫಾರಸು ಮಾಡಲಾದ ಸಾವಯವ ಗೊಬ್ಬರಗಳು:",
    quantity: "ಪ್ರಮಾಣ:",
    application: "ಬಳಕೆ:",
    note: "* ಇವು ಸಾಮಾನ್ಯ ಶಿಫಾರಸುಗಳು. ಮಣ್ಣಿನ ಪರೀಕ್ಷೆ ಮತ್ತು ನಿರ್ದಿಷ್ಟ ಬೆಳೆ ವಿಧದ ಆಧಾರದ ಮೇಲೆ ಸರಿಹೊಂದಿಸಿ।",
    enterArea: "ವಿಸ್ತೀರ್ಣವನ್ನು ನಮೂದಿಸಿ",
    selectCrop: "ಬೆಳೆ ಪ್ರಕಾರವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    acres: "ಎಕರೆಗಳು",
    hectares: "ಹೆಕ್ಟೇರ್‌ಗಳು",
    crops: {
      rice: "ಅಕ್ಕಿ",
      wheat: "ಗೋಧಿ",
      vegetables: "ತರಕಾರಿಗಳು",
      pulses: "ದಾಳಿಗಳು",
      fruits: "ಹಣ್ಣುಗಳು"
    }
  },
  Malayalam: {
    title: "ജൈവ വളം കാൽക്കുലേറ്റർ",
    description: "നിങ്ങളുടെ ഭൂപ്രദേശവും വിള തരവും അടിസ്ഥാനമാക്കി ജൈവ വള ആവശ്യകതകൾ കണക്കാക്കുക",
    landArea: "ഭൂപ്രദേശം",
    cropType: "വിള തരം",
    calculate: "കണക്കാക്കുക",
    recommended: "ശുപാർശ ചെയ്യുന്ന ജൈവ വളങ്ങൾ:",
    quantity: "അളവ്:",
    application: "പ്രയോഗം:",
    note: "* ഇവ പൊതുവായ ശുപാർശകളാണ്. മണ്ണ് പരിശോധനയും നിർദ്ദിഷ്ട വിള ഇനവും അടിസ്ഥാനമാക്കി ക്രമീകരിക്കുക।",
    enterArea: "പ്രദേശം നൽകുക",
    selectCrop: "വിള തരം തിരഞ്ഞെടുക്കുക",
    acres: "ഏക്കർ",
    hectares: "ഹെക്ടർ",
    crops: {
      rice: "നെല്ല്",
      wheat: "ഗോതമ്പ്",
      vegetables: "പച്ചക്കറികൾ",
      pulses: "പയർവർഗ്ഗങ്ങൾ",
      fruits: "പഴങ്ങൾ"
    }
  }
};

interface FertilizerCalculatorProps {
  language?: string;
}

const FertilizerCalculator = ({ language = "English" }: FertilizerCalculatorProps) => {
  const t = translations[language] || translations.English;
  const [landArea, setLandArea] = useState("");
  const [unit, setUnit] = useState("acres");
  const [cropType, setCropType] = useState("");
  const [recommendations, setRecommendations] = useState<FertilizerRecommendation[]>([]);

  const calculateFertilizer = () => {
    if (!landArea || !cropType) return;

    let areaInAcres = parseFloat(landArea);
    
    // Convert to acres if needed
    if (unit === "hectares") {
      areaInAcres = areaInAcres * 2.47105;
    }

    const cropData = cropFertilizerData[cropType];
    if (!cropData) return;

    const scaledRecommendations = cropData.fertilizers.map(fert => {
      const quantity = parseFloat(fert.quantity);
      const scaledQuantity = (quantity * areaInAcres).toFixed(1);
      const unitMatch = fert.quantity.match(/[a-zA-Z]+/);
      const quantityUnit = unitMatch ? unitMatch[0] : "";
      
      return {
        ...fert,
        quantity: `${scaledQuantity} ${quantityUnit}`
      };
    });

    setRecommendations(scaledRecommendations);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm" className="gap-2">
          <Calculator className="h-4 w-4" />
          {language === "English" ? "Fertilizer Calculator" : "उर्वरक कैलकुलेटर"}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{t.title}</DialogTitle>
          <DialogDescription>
            {t.description}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="landArea">{t.landArea}</Label>
            <div className="flex gap-2">
              <Input
                id="landArea"
                type="number"
                placeholder={t.enterArea}
                value={landArea}
                onChange={(e) => setLandArea(e.target.value)}
                className="flex-1"
              />
              <Select value={unit} onValueChange={setUnit}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="acres">{t.acres}</SelectItem>
                  <SelectItem value="hectares">{t.hectares}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cropType">{t.cropType}</Label>
            <Select value={cropType} onValueChange={setCropType}>
              <SelectTrigger id="cropType">
                <SelectValue placeholder={t.selectCrop} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rice">{t.crops.rice}</SelectItem>
                <SelectItem value="wheat">{t.crops.wheat}</SelectItem>
                <SelectItem value="vegetables">{t.crops.vegetables}</SelectItem>
                <SelectItem value="pulses">{t.crops.pulses}</SelectItem>
                <SelectItem value="fruits">{t.crops.fruits}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button onClick={calculateFertilizer} className="w-full">
            {t.calculate}
          </Button>

          {recommendations.length > 0 && (
            <div className="space-y-3 mt-6">
              <h3 className="font-semibold text-lg">{t.recommended}</h3>
              {recommendations.map((rec, index) => (
                <Card key={index}>
                  <CardContent className="p-4">
                    <h4 className="font-medium text-primary mb-2">{rec.name}</h4>
                    <div className="text-sm space-y-1">
                      <p><span className="text-muted-foreground">{t.quantity}</span> <span className="font-medium">{rec.quantity}</span></p>
                      <p><span className="text-muted-foreground">{t.application}</span> {rec.timing}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
              <p className="text-xs text-muted-foreground mt-4">
                {t.note}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FertilizerCalculator;
