import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async () => {
  const lessons = await getCollection('lessons');
  const courses = await getCollection('courses');
  const courseTitle = new Map(courses.map((c) => [c.data.id, c.data.title]));
  const payload = lessons.map((l) => ({
    slug: l.id,
    title: l.data.title,
    course: l.data.course,
    courseTitle: courseTitle.get(l.data.course) ?? l.data.course,
    unit: l.data.unit,
    topics: l.data.topics,
    essentialQuestion: l.data.essentialQuestion,
    objectives: l.data.objectives,
    difficulty: l.data.difficulty,
  }));
  return new Response(JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json' },
  });
};
