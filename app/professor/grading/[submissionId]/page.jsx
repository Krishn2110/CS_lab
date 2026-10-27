import ProfessorGradingClient from './ProfessorGradingClient';

// Static route shell for dynamic client-side professor grading workbench
export function generateStaticParams() {
  return [{ submissionId: 'shell' }];
}

export default function Page() {
  return <ProfessorGradingClient />;
}
