"use client"

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Settings2, GripVertical, Check, Layout, Move } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

interface LayoutCustomizerProps {
  layoutSettings: {
    showSummary: boolean;
    showCharts: boolean;
    showAI: boolean;
  };
  onLayoutChange: (settings: any) => void;
}

export function LayoutCustomizer({ layoutSettings, onLayoutChange }: LayoutCustomizerProps) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  const toggleSetting = (key: keyof typeof layoutSettings) => {
    onLayoutChange({
      ...layoutSettings,
      [key]: !layoutSettings[key]
    });
  };

  const handleSave = () => {
    setIsOpen(false);
    toast({
      title: "tata letak disimpan",
      description: "preferensi tampilan dashboard anda telah diperbarui.",
    });
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 no-uppercase">
          <Layout className="h-4 w-4" /> atur tampilan
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 no-uppercase">
        <div className="space-y-4">
          <div className="space-y-1">
            <h4 className="font-semibold text-sm">kustomisasi dashboard</h4>
            <p className="text-xs text-muted-foreground">atur visibilitas komponen dashboard anda.</p>
          </div>
          
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between space-x-2">
              <Label htmlFor="show-summary" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-2">
                <Move className="h-3 w-3 text-muted-foreground" /> ringkasan profit
              </Label>
              <Switch 
                id="show-summary" 
                checked={layoutSettings.showSummary} 
                onCheckedChange={() => toggleSetting('showSummary')}
              />
            </div>
            
            <div className="flex items-center justify-between space-x-2">
              <Label htmlFor="show-charts" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-2">
                <Move className="h-3 w-3 text-muted-foreground" /> visualisasi tren
              </Label>
              <Switch 
                id="show-charts" 
                checked={layoutSettings.showCharts} 
                onCheckedChange={() => toggleSetting('showCharts')}
              />
            </div>
            
            <div className="flex items-center justify-between space-x-2">
              <Label htmlFor="show-ai" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-2">
                <Move className="h-3 w-3 text-muted-foreground" /> ai insights
              </Label>
              <Switch 
                id="show-ai" 
                checked={layoutSettings.showAI} 
                onCheckedChange={() => toggleSetting('showAI')}
              />
            </div>
          </div>
          
          <Button className="w-full bg-primary hover:bg-primary/90" size="sm" onClick={handleSave}>
            <Check className="mr-2 h-4 w-4" /> simpan pengaturan
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}