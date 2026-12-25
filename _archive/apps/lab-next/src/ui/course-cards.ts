import type { CourseId, CourseSpec } from '../course/types';
import { el } from './dom';
import './styles.css';

export interface CourseCardsProps {
  courses: CourseSpec[];
  onEnter: (id: CourseId) => void;
}

export interface MountHandle {
  dispose: () => void;
}

/** 封面 / 选课卡片组：五课入口，点击回调进入对应实验。 */
export function mountCourseCards(container: HTMLElement, props: CourseCardsProps): MountHandle {
  const root = el('div', { className: 'lab-ui-root' });
  const grid = el('div', { className: 'course-cards' });

  for (const course of props.courses) {
    const card = el('article', {
      className: 'course-card',
      dataset: { course: course.meta.id },
    });
    card.style.setProperty('--card-accent', course.meta.accent ?? '#3d8b8b');

    card.append(
      el('div', { className: 'course-card__badge', text: `实验 ${course.meta.id}` }),
      el('div', { className: 'course-card__title', text: course.meta.title }),
      el('div', { className: 'course-card__sub', text: course.meta.subtitle }),
      el(
        'div',
        { className: 'course-card__meta' },
        course.meta.instruments.map((inst) => el('span', { className: 'course-card__chip', text: inst })),
      ),
      el(
        'button',
        {
          className: 'lab-btn lab-btn--primary course-card__enter',
          text: '进入预习',
          onClick: () => props.onEnter(course.meta.id),
        },
      ),
    );
    grid.append(card);
  }

  root.append(grid);
  container.append(root);

  return {
    dispose: () => root.remove(),
  };
}
