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
  subject: string;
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
      <div className="flex flex-wrap items-center gap-2 mb-4">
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
              className="chip"
            >
              {tab.label}
              <span className="chip-count text-faint tabular-nums" aria-hidden="true">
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
            className="ml-auto cursor-pointer rounded-full px-3 py-2 text-sm font-semibold text-ink-soft hover:text-ink underline decoration-line decoration-2 underline-offset-4"
          >
            Show all courses
          </button>
        )}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {visible.length === 0 ? (
        <div className="rounded-2xl border-[1.5px] border-line bg-panel p-8 sm:p-10 text-center">
          <p className="font-display text-2xl font-semibold mb-2">
            {filter === 'hidden' ? 'Nothing hidden yet' : 'No courses in your list yet'}
          </p>
          <p className="text-ink-soft text-sm leading-relaxed mb-5 max-w-md mx-auto">
            {filter === 'hidden'
              ? 'The Hidden tab is only for reviewing what you removed. Switch to All courses to add something back.'
              : 'Switch to All courses and add the subjects you are taking; everything else stays out of the way.'}
          </p>
          <button type="button" onClick={() => setFilter('all')} className="btn btn-primary btn-sm">
            Browse all courses
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {visible.map((course) => {
            const mine = isMine(course.id);
            return (
              <article key={course.id} className="mission-card" data-subject={course.subject}>
                <div className="mission-cover">
                  <img loading="lazy" src={`${base}images/course-make.jpg`} alt={`${course.title} project work`} width="640" height="360" />
                </div>
                <div className="flex h-full flex-col p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="make-pill">Project inside</span>
                    <p className="text-[0.72rem] font-semibold text-mute tabular-nums">
                      {course.lessonCount} mini-lessons
                    </p>
                  </div>
                  <p className="text-[0.72rem] font-bold text-mute">{course.subjectLabel}</p>
                  <h2 className="display text-[1.45rem] leading-tight mb-1.5">
                    <a
                      className="no-underline text-ink hover:underline decoration-[1.5px] underline-offset-4"
                      href={`${base}courses/${course.id}/`}
                    >
                      {course.title}
                    </a>
                  </h2>
                  <p className="text-sm text-ink-soft leading-relaxed mb-4">{course.tagline}</p>

                  {(course.provisional || course.level) && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {course.provisional && <span className="mono-tag">Provisional</span>}
                      {course.level && <span className="mono-tag">{course.level}</span>}
                    </div>
                  )}

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-1">
                    <a
                      className="btn btn-primary btn-sm no-underline"
                      href={`${base}courses/${course.id}/`}
                    >
                      Start making →
                    </a>
                    <button
                      type="button"
                      onClick={() => toggle(course)}
                      aria-pressed={mine}
                      aria-label={`${mine ? 'Remove' : 'Add'} ${course.title} ${mine ? 'from' : 'to'} your course list`}
                      className="course-toggle"
                    >
                      <span aria-hidden="true" className="mr-1">
                        {mine ? '✓' : '+'}
                      </span>
                      {mine ? 'In your list' : 'Add to list'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="mt-5 text-sm text-mute">
        Picked courses are remembered in this browser profile only. Different people, different
        devices, different lists.
      </p>
    </div>
  );
}
