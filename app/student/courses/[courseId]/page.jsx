import CourseDetailClient from './CourseDetailClient';

// Static route shell for dynamic client-side course loading
export function generateStaticParams() {
  return [{ courseId: 'shell' }];
}

export default function Page() {
  return <CourseDetailClient />;
}
