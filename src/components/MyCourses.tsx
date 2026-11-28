import { useEffect, useState } from 'react';
import { onCoursePrefsChange, readHiddenCourses } from '../lib/course-prefs';
import type { CourseCardData } from './CourseCatalog';

export default function MyCourses({
  courses,
  base,
  limit = 9,
}: {
  courses: CourseCardData[];
  base: string;
  limit?: number;
}) {
  const [hidden, setHidden] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setHidden(readHiddenCourses());
    setReady(true);
    return onCoursePrefsChange(() => setHidden(readHiddenCourses()));
  }, []);

  const mine = courses.filter((course) => !hidden.includes(course.id));
  const shown = mine.slice(0, limit);

  if (ready && mine.length === 0) {
    return (
      <div className="border border-line bg-panel p-8">
        <p className="font-serif text-xl mb-2">Your course list is empty.</p>
        <p className="text-ink-soft text-sm leading-relaxed mb-4 max-w-lg">
          You have hidden every course. Open the catalog to add the ones you are taking — your
          choices stay in this browser only.
        </p>
        <a className="mono-tag no-underline hover:border-ink transition-colors" href={`${base}courses/`}>
          Choose courses
        </a>
      </div>
    );
  }

  return (
    <div>
      <div className="grid gap-px border border-line bg-line sm:grid-cols-3">
        {shown.map((course) => (
          <a
            key={course.id}
            href={`${base}courses/${course.id}/`}
            className="block bg-paper p-5 no-underline hover:bg-panel transition-colors"
          >
            <p className="kicker mb-2">{course.subjectLabel}</p>
            <h3 className="display text-xl mb-1">{course.title}</h3>
            <p className="text-ink-soft text-sm leading-relaxed">{course.tagline}</p>
          </a>
        ))}
      </div>
      <p className="mt-3 text-sm text-mute">
        {ready ? (
          <>
            Showing {shown.length} of {courses.length} courses
            {hidden.length > 0 && ` · ${hidden.length} hidden`} ·{' '}
            <a className="underline decoration-line underline-offset-4 hover:decoration-ink" href={`${base}courses/`}>
              change my courses
            </a>
          </>
        ) : (
          <>Saved in this browser only.</>
        )}
      </p>
    </div>
  );
}
