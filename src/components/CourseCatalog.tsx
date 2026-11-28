import { useEffect, useMemo, useState } from 'react';
import {
  onCoursePrefsChange,
  readHiddenCourses,
  showAllCourses,
  toggleCourseVisibility,
} from '../lib/course-prefs';

export interface CourseCardData {
  id: string;
  title: string;
  subjectLabel: string;
  tagline: string;
  provisional: boolean;
  level?: string;
  lessonCount: number;
}

type Filter = 'all' | 'mine' | 'hidden';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All courses' },
  { id: 'mine', label: 'My courses' },
  { id: 'hidden', label: 'Hidden' },
];

export default function CourseCatalog({
  courses,
  base,
}: {
  courses: CourseCardData[];
  base: string;
}) {
  const [hidden, setHidden] = useState<string[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [ready, setReady] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    setHidden(readHiddenCourses());
    setReady(true);
    return onCoursePrefsChange(() => setHidden(readHiddenCourses()));
  }, []);

  const isMine = (id: string) => !hidden.includes(id);

  const visible = useMemo(
    () =>
      courses.filter((course) =>
        filter === 'all' ? true : filter === 'mine' ? isMine(course.id) : hidden.includes(course.id)
      ),
    [courses, filter, hidden]
  );

  const toggle = (course: CourseCardData) => {
    const nowHidden = !hidden.includes(course.id);
    setHidden(toggleCourseVisibility(course.id));
    setAnnouncement(
      nowHidden
        ? `${course.title} hidden. It will not appear in My courses.`
        : `${course.title} added to My courses.`
    );
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-y border-line py-3 mb-2">
        <span className="kicker">Show</span>
        {FILTERS.map((tab) => {
          const count =
            tab.id === 'all' ? courses.length : tab.id === 'mine' ? courses.length - hidden.length : hidden.length;
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              aria-pressed={active}
              className={`mono-tag cursor-pointer transition-colors ${
                active ? 'border-ink text-ink' : 'hover:border-ink hover:text-ink'
              }`}
            >
              {tab.label}
              <span className="text-faint" aria-hidden="true">
                {count}
              </span>
            </button>
          );
        })}
        {ready && hidden.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setHidden(showAllCourses());
              setAnnouncement('All courses are visible again.');
            }}
            className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-mute hover:text-ink underline decoration-line underline-offset-4 cursor-pointer ml-auto"
          >
            Show all courses
          </button>
        )}
      </div>

      <p className="text-mute text-sm leading-relaxed mb-6 max-w-2xl">
        Pick the courses you are actually taking. Your list is stored in this browser only — no
        account, no server, and independent of anyone else using a different browser profile.
      </p>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {visible.length === 0 ? (
        <div className="border border-line bg-panel p-8 text-center">
          <p className="font-serif text-xl mb-2">
            {filter === 'hidden' ? 'Nothing hidden yet.' : 'No courses in your list yet.'}
          </p>
          <p className="text-ink-soft text-sm leading-relaxed mb-4 max-w-md mx-auto">
            {filter === 'hidden'
              ? 'Use “Hidden” only to review what you have removed. Switch to All courses to add something back.'
              : 'Switch to All courses and add the subjects you are taking; everything else stays out of the way.'}
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="mono-tag cursor-pointer hover:border-ink transition-colors"
          >
            Browse all courses
          </button>
        </div>
      ) : (
        <div className="grid gap-px border border-line bg-line sm:grid-cols-2">
          {visible.map((course) => {
            const mine = isMine(course.id);
            return (
              <article key={course.id} className="flex flex-col bg-paper p-6">
                <div className="flex items-baseline justify-between gap-3 mb-2">
                  <p className="kicker">{course.subjectLabel}</p>
                  <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-faint">
                    {course.lessonCount} lesson{course.lessonCount === 1 ? '' : 's'}
                  </p>
                </div>
                <h2 className="display text-2xl mb-2">
                  <a
                    className="no-underline hover:underline decoration-line underline-offset-4"
                    href={`${base}courses/${course.id}/`}
                  >
                    {course.title}
                  </a>
                </h2>
                <p className="text-ink-soft text-sm leading-relaxed mb-4">{course.tagline}</p>
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  {course.provisional && <span className="mono-tag">Provisional</span>}
                  {course.level && <span className="mono-tag">{course.level}</span>}
                </div>
                <button
                  type="button"
                  onClick={() => toggle(course)}
                  aria-pressed={mine}
                  aria-label={`${mine ? 'Remove' : 'Add'} ${course.title} ${mine ? 'from' : 'to'} my courses`}
                  className={`mt-auto self-start mono-tag cursor-pointer transition-colors ${
                    mine ? 'border-ink text-ink' : 'hover:border-ink hover:text-ink'
                  }`}
                >
                  <span aria-hidden="true">{mine ? '✓' : '+'}</span>
                  {mine ? 'In my courses' : 'Add to my courses'}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
