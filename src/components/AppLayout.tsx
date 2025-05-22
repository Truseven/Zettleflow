
"use client";

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarTrigger,
  SidebarContent,
  SidebarFooter,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { NoteList } from './NoteList';
import { NoteEditor } from './NoteEditor';
import { SearchBar } from './SearchBar';
import { useNotes } from '@/contexts/NoteContext';
import { useState, useEffect } from 'react';
import { PlusCircle, Settings, LogOut, Sun, Moon, Palette } from 'lucide-react';
import { Toaster } from '@/components/ui/toaster';
import { DraggableVerticalHandle } from './DraggableVerticalHandle';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const DEFAULT_SIDEBAR_WIDTH_PX = 256; // 16rem
const MIN_SIDEBAR_WIDTH_PX = 180; // Approx 11.25rem
const MAX_SIDEBAR_WIDTH_PX = 600; // Approx 37.5rem

interface AccentPalette {
  id: string;
  name: string;
  values: {
    primary: string; // HSL "H S% L%"
    primaryForeground: string; // HSL
    accent: string; // HSL
    accentForeground: string; // HSL
    ring: string; // HSL
    // For chart colors, we'd add them here if needed
    // chart1?: string;
    // chart2?: string;
  };
}

const ACCENT_PALETTES: AccentPalette[] = [
  {
    id: 'default',
    name: 'Default',
    values: { // These values will be effectively ignored, as we'll remove inline styles
      primary: '', 
      primaryForeground: '',
      accent: '',
      accentForeground: '',
      ring: '',
    },
  },
  {
    id: 'ocean',
    name: 'Ocean Blue',
    values: {
      primary: '205 90% 40%', // Darker Blue
      primaryForeground: '210 40% 98%', // Almost White
      accent: '200 85% 60%', // Lighter Blue
      accentForeground: '205 90% 20%', // Dark Blue
      ring: '200 85% 60%', // Lighter Blue
    },
  },
  {
    id: 'forest',
    name: 'Forest Green',
    values: {
      primary: '120 60% 30%', // Dark Green
      primaryForeground: '120 25% 95%', // Almost White
      accent: '110 50% 50%', // Lighter Green
      accentForeground: '120 60% 20%', // Darker Green
      ring: '110 50% 50%', // Lighter Green
    },
  },
  {
    id: 'sunset',
    name: 'Sunset Orange',
    values: {
      primary: '25 90% 50%', // Bright Orange
      primaryForeground: '25 80% 98%', // Almost White
      accent: '35 85% 65%', // Lighter Orange
      accentForeground: '25 90% 30%', // Darker Orange
      ring: '35 85% 65%', // Lighter Orange
    },
  },
  {
    id: 'royalPurple',
    name: 'Royal Purple',
    values: {
      primary: '260 60% 50%', // Purple
      primaryForeground: '260 50% 98%', // Almost White
      accent: '270 70% 70%', // Lighter Purple
      accentForeground: '260 60% 30%', // Darker Purple
      ring: '270 70% 70%', // Lighter Purple
    },
  }
];

const CSS_VAR_MAP: Record<keyof AccentPalette['values'], string> = {
  primary: '--primary',
  primaryForeground: '--primary-foreground',
  accent: '--accent',
  accentForeground: '--accent-foreground',
  ring: '--ring',
};


export function AppLayout() {
  const { addNote } = useNotes();
  const [searchTerm, setSearchTerm] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [sidebarWidth, setSidebarWidth] = useState(DEFAULT_SIDEBAR_WIDTH_PX);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activePaletteId, setActivePaletteId] = useState<string>(ACCENT_PALETTES[0].id);


  // Effect to load theme and sidebar width from localStorage
  useEffect(() => {
    const storedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const initialTheme = storedTheme || (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    setTheme(initialTheme);

    const storedSidebarWidth = localStorage.getItem('sidebarWidth');
    if (storedSidebarWidth) {
      const numWidth = parseInt(storedSidebarWidth, 10);
      if (!isNaN(numWidth)) {
        setSidebarWidth(Math.max(MIN_SIDEBAR_WIDTH_PX, Math.min(numWidth, MAX_SIDEBAR_WIDTH_PX)));
      }
    }
    const storedPaletteId = localStorage.getItem('activePaletteId');
    if (storedPaletteId && ACCENT_PALETTES.find(p => p.id === storedPaletteId)) {
      setActivePaletteId(storedPaletteId);
    }
  }, []);

  // Effect to apply theme (light/dark) to HTML element and save to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      localStorage.setItem('theme', theme);
    }
  }, [theme]);

  // Effect to apply accent palette CSS variables and save to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const palette = ACCENT_PALETTES.find(p => p.id === activePaletteId);
      if (palette) {
        Object.entries(CSS_VAR_MAP).forEach(([key, cssVar]) => {
          const typedKey = key as keyof AccentPalette['values'];
          if (activePaletteId === 'default' || !palette.values[typedKey]) {
            document.documentElement.style.removeProperty(cssVar);
          } else {
            document.documentElement.style.setProperty(cssVar, palette.values[typedKey]);
          }
        });
        localStorage.setItem('activePaletteId', activePaletteId);
      }
    }
  }, [activePaletteId, theme]); // Re-apply if base theme changes too, for 'default' case

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleSidebarResize = (newWidth: number) => {
    const clampedWidth = Math.max(MIN_SIDEBAR_WIDTH_PX, Math.min(newWidth, MAX_SIDEBAR_WIDTH_PX));
    setSidebarWidth(clampedWidth);
     if (typeof window !== 'undefined') {
      localStorage.setItem('sidebarWidth', clampedWidth.toString());
    }
  };

  const handlePaletteChange = (paletteId: string) => {
    setActivePaletteId(paletteId);
  };

  return (
    <SidebarProvider
      defaultOpen={true}
      style={{ '--sidebar-width': `${sidebarWidth}px` } as React.CSSProperties}
    >
      <Sidebar collapsible="icon" className="border-r">
        <SidebarHeader className="p-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold text-primary group-data-[state=collapsed]:hidden">ZettelFlow</h1>
            <SidebarTrigger />
          </div>
        </SidebarHeader>
        <SidebarContent className="p-0 flex flex-col">
          <div className="p-4 space-y-3">
            <SearchBar searchTerm={searchTerm} onSearchChange={setSearchTerm} />
            <Button onClick={() => addNote(null)} className="w-full">
              <PlusCircle className="mr-2 h-4 w-4" /> 
              <span className="group-data-[state=expanded]:inline group-data-[state=collapsed]:hidden">New Root Note</span>
            </Button>
          </div>
          <div className="flex-grow min-h-0"> {/* This div allows NoteList to scroll correctly */}
            <NoteList searchTerm={searchTerm} />
          </div>
        </SidebarContent>
        <SidebarFooter className="p-4 mt-auto border-t">
           <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={toggleTheme} tooltip={theme === 'light' ? "Switch to Dark Mode" : "Switch to Light Mode"}>
                {theme === 'light' ? <Moon /> : <Sun />}
                <span className="group-data-[state=expanded]:inline group-data-[state=collapsed]:hidden">Toggle Theme</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
              <DialogTrigger asChild>
                <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Customize Appearance">
                        <Palette />
                        <span className="group-data-[state=expanded]:inline group-data-[state=collapsed]:hidden">Appearance</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Customize Appearance</DialogTitle>
                  <DialogDescription>
                    Choose an accent color palette for the application. Changes are saved automatically.
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  <RadioGroup value={activePaletteId} onValueChange={handlePaletteChange}>
                    {ACCENT_PALETTES.map(palette => (
                      <div key={palette.id} className="flex items-center space-x-2">
                        <RadioGroupItem value={palette.id} id={`palette-${palette.id}`} />
                        <Label htmlFor={`palette-${palette.id}`} className="flex-1 cursor-pointer">
                          {palette.name}
                          {palette.id !== 'default' && (
                            <div className="flex space-x-1 mt-1">
                              <span className="h-4 w-8 rounded border" style={{ backgroundColor: `hsl(${palette.values.primary})` }} title="Primary"></span>
                              <span className="h-4 w-8 rounded border" style={{ backgroundColor: `hsl(${palette.values.accent})` }} title="Accent"></span>
                            </div>
                          )}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
                <DialogFooter>
                  <Button onClick={() => setIsSettingsOpen(false)}>Close</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <SidebarMenuItem>
                <SidebarMenuButton tooltip="Settings (Not Implemented)">
                    <Settings />
                    <span className="group-data-[state=expanded]:inline group-data-[state=collapsed]:hidden">Settings</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
                <SidebarMenuButton tooltip="Logout (Not Implemented)">
                    <LogOut />
                    <span className="group-data-[state=expanded]:inline group-data-[state=collapsed]:hidden">Logout</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
           </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <DraggableVerticalHandle
        onResize={handleSidebarResize}
        currentSidebarWidth={sidebarWidth}
      />

      <SidebarInset className="bg-background">
        <NoteEditor />
      </SidebarInset>
      <Toaster />
    </SidebarProvider>
  );
}

