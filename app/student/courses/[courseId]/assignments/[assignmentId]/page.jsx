import AssignmentDetailClient from './AssignmentDetailClient';

// Static route shell for dynamic client-side assignment loading
export function generateStaticParams() {
  return [{ courseId: 'shell', assignmentId: 'shell' }];
}

export default function Page() {
  return <AssignmentDetailClient />;
}
