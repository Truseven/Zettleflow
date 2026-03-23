"use client";

import { useNotes } from '@/contexts/NoteContext';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useRef, useState } from 'react';
import { Download, Upload, Database } from 'lucide-react';
import {
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export function DataBackupDialog() {
  const { exportNotesJson, importNotesJson } = useNotes();
  const [open, setOpen] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<{ name: string; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownload = () => {
    const json = exportNotesJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zettelflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setImportError(null);
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      setPendingFile({ name: file.name, text });
    } catch {
      setImportError('Could not read the file.');
    }
  };

  const confirmImport = () => {
    if (!pendingFile) return;
    const result = importNotesJson(pendingFile.text);
    setPendingFile(null);
    if (!result.ok) {
      setImportError(result.error);
    } else {
      setOpen(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setImportError(null); }}>
        <DialogTrigger asChild>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Export or import your notes">
              <Database className="h-4 w-4" />
              <span className="group-data-[state=expanded]:inline group-data-[state=collapsed]:hidden">
                Data & backup
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Data & backup</DialogTitle>
            <DialogDescription>
              Export a JSON backup of all notes (local-first storage). Import replaces all notes in this browser—use with care.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-2">
            <Button type="button" variant="secondary" className="w-full justify-start" onClick={handleDownload}>
              <Download className="mr-2 h-4 w-4" />
              Export backup (.json)
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={handleFileChange}
            />
            <Button
              type="button"
              variant="outline"
              className="w-full justify-start"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="mr-2 h-4 w-4" />
              Import from file…
            </Button>
            {importError && (
              <p className="text-sm text-destructive" role="alert">
                {importError}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!pendingFile} onOpenChange={(v) => !v && setPendingFile(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace all notes?</AlertDialogTitle>
            <AlertDialogDescription>
              This will replace every note in this browser with the contents of{' '}
              <span className="font-medium">{pendingFile?.name}</span>. Your current notes will be overwritten
              (you can export a backup first). This cannot be undone except by importing another file.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmImport}>Import and replace</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
