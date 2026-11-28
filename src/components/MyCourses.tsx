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
      <div className="rounded-2xl border-[1.5px] border-line bg-panel p-8">
        <p className="font-display text-xl font-semibold mb-2">Your course list is empty</p>
        <p className="text-ink-soft text-sm leading-relaxed mb-5 max-w-lg">
          You have hidden every course. Open the catalog to add the ones you are taking — your
          choices stay in this browser only.
        </p>
        <a className="btn btn-primary btn-sm" href={`${base}courses/`}>
          Choose courses
        </a>
      </div>
    );
  }

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((course) => (
          <a
            key={course.id}
            href={`${base}courses/${course.id}/`}
            data-subject={course.subject}
            className="mission-card no-underline"
          >
            <div className="mission-cover">
              <img loading="lazy" src={`${base}images/course-make.jpg`} alt={`${course.title} project work`} width="640" height="360" />
            </div>
            <div className="flex h-full flex-col p-5">
              <p className="mb-1.5"><span className="make-pill">Project inside</span></p>
              <p className="text-[0.7rem] font-bold text-mute mb-1">{course.subjectLabel}</p>
              <h3 className="display text-[1.2rem] leading-tight mb-1 text-ink">{course.title}</h3>
              <p className="text-[0.85rem] text-ink-soft leading-relaxed line-clamp-2">{course.tagline}</p>
              <p className="mt-3 text-[0.72rem] font-semibold text-mute tabular-nums">
                {course.lessonCount} mini-lessons
              </p>
            </div>
          </a>
        ))}
      </div>
      <p className="mt-3 text-sm text-mute">
        {ready ? (
          <>
            Showing {shown.length} of {courses.length} courses
            {hidden.length > 0 && ` · ${hidden.length} hidden`} ·{' '}
            <a className="font-semibold text-ink-soft underline decoration-line decoration-2 underline-offset-4 hover:text-ink" href={`${base}courses/`}>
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
