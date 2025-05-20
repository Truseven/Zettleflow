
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

export function AppLayout() {
  const { addNote } = useNotes();
  const [searchTerm, setSearchTerm] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Effect to load theme from localStorage and set initial theme
  useEffect(() => {
    const storedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    // Respect system preference if no theme is stored
    const initialTheme = storedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    setTheme(initialTheme);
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

  return (
    <SidebarProvider defaultOpen={true}>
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
                <span>Toggle Theme</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton tooltip="Settings (Not Implemented)">
                    <Settings />
                    <span>Settings</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
                <SidebarMenuButton tooltip="Logout (Not Implemented)">
                    <LogOut />
                    <span>Logout</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
           </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="bg-background">
        <NoteEditor />
      </SidebarInset>
      <Toaster />
    </SidebarProvider>
  );
}
