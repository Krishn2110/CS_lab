import ProfessorCourseDetailClient from './ProfessorCourseDetailClient';

// Static route shell for dynamic client-side professor course hub
export function generateStaticParams() {
  return [{ courseId: 'shell' }];
}

export default function Page() {
  return <ProfessorCourseDetailClient />;
}
