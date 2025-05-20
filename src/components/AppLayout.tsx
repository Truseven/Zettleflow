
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
import { PlusCircle, Settings, LogOut, Sun, Moon } from 'lucide-react';
import { Toaster } from '@/components/ui/toaster';
import { DraggableVerticalHandle } from './DraggableVerticalHandle';

const DEFAULT_SIDEBAR_WIDTH_PX = 256; // 16rem
const MIN_SIDEBAR_WIDTH_PX = 180; // Approx 11.25rem
const MAX_SIDEBAR_WIDTH_PX = 600; // Approx 37.5rem

export function AppLayout() {
  const { addNote } = useNotes();
  const [searchTerm, setSearchTerm] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [sidebarWidth, setSidebarWidth] = useState(DEFAULT_SIDEBAR_WIDTH_PX);

  // Effect to load theme from localStorage and set initial theme
  useEffect(() => {
    const storedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const initialTheme = storedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    setTheme(initialTheme);

    const storedSidebarWidth = localStorage.getItem('sidebarWidth');
    if (storedSidebarWidth) {
      const numWidth = parseInt(storedSidebarWidth, 10);
      if (!isNaN(numWidth)) {
        setSidebarWidth(Math.max(MIN_SIDEBAR_WIDTH_PX, Math.min(numWidth, MAX_SIDEBAR_WIDTH_PX)));
      }
    }
  }, []);

  // Effect to apply theme to HTML element and save to localStorage
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleSidebarResize = (newWidth: number) => {
    const clampedWidth = Math.max(MIN_SIDEBAR_WIDTH_PX, Math.min(newWidth, MAX_SIDEBAR_WIDTH_PX));
    setSidebarWidth(clampedWidth);
    localStorage.setItem('sidebarWidth', clampedWidth.toString());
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
              <PlusCircle className="mr-2 h-4 w-4" /> New Root Note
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
