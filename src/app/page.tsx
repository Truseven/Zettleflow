
import { NoteProvider } from '@/contexts/NoteContext';
import { AppLayout } from '@/components/AppLayout';

export default function Home() {
  return (
    <NoteProvider>
      <AppLayout />
    </NoteProvider>
  );
}
