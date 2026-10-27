import SubmissionDetailClient from './SubmissionDetailClient';

// Static route shell for dynamic client-side submission loading
export function generateStaticParams() {
  return [{ submissionId: 'shell' }];
}

export default function Page() {
  return <SubmissionDetailClient />;
}
