import TAGradingClient from './TAGradingClient';

// Static route shell for dynamic client-side TA grading workbench
export function generateStaticParams() {
  return [{ submissionId: 'shell' }];
}

export default function Page() {
  return <TAGradingClient />;
}
