import { Suspense } from 'react';
import OnlineIDEClient from './OnlineIDEClient';
import { LoadingState } from '@/components/ui/States';

// Static route shell for dynamic client-side IDE problem workspace
export function generateStaticParams() {
  return [{ courseId: 'shell', assignmentId: 'shell' }];
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background">
          <LoadingState message="Configuring Online IDE workspace and compiler toolchain..." />
        </div>
      }
    >
      <OnlineIDEClient />
    </Suspense>
  );
}
