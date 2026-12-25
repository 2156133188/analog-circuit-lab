import type { CourseSpec, GuideStep } from '../course/types';
import { el } from './dom';
import './styles.css';

export interface GuideTimelineProps {
  course: CourseSpec;
  activeStepId?: string;
  doneIds?: string[];
  onSelect: (step: GuideStep) => void;
}

export interface GuideTimelineHandle {
  dispose: () => void;
  update: (patch: { activeStepId?: string; doneIds?: string[] }) => void;
}

/** 引导时间线：步骤列表、当前步高亮、why/observe 展示、点击定位。 */
export function mountGuideTimeline(container: HTMLElement, props: GuideTimelineProps): GuideTimelineHandle {
  const root = el('div', { className: 'lab-ui-root', dataset: { hudRegion: 'guide' } });
  const done = new Set(props.doneIds ?? []);
  let activeId = props.activeStepId ?? props.course.guide[0]?.id;

  const timeline = el('div', { className: 'guide-timeline' });
  const panel = el('div', { className: 'guide-panel' });

  const stepNodes = new Map<string, HTMLElement>();

  function renderPanel(step: GuideStep | undefined) {
    panel.replaceChildren();
    if (!step) return;
    panel.append(
      el('div', { className: 'guide-panel__instruction', text: step.instruction }),
      el('div', { className: 'guide-panel__why', text: `为什么：${step.why}` }),
    );
    if (step.observe) {
      panel.append(el('div', { className: 'guide-panel__observe', text: `观察 / 判断：${step.observe}` }));
    }
    if (step.hint) {
      panel.append(el('div', { className: 'guide-panel__why', text: `提示：${step.hint}` }));
    }
  }

  function refresh() {
    for (const [id, node] of stepNodes) {
      node.classList.toggle('guide-step--active', id === activeId);
      node.classList.toggle('guide-step--done', done.has(id));
    }
    renderPanel(props.course.guide.find((s) => s.id === activeId));
  }

  for (const step of props.course.guide) {
    const node = el('div', {
      className: 'guide-step',
      dataset: { step: step.id },
      onClick: () => {
        activeId = step.id;
        props.onSelect(step);
        refresh();
      },
    });
    node.append(
      el('div', { className: 'guide-step__title', text: step.title }),
      el('div', { className: 'guide-step__why', text: step.why }),
    );
    if (step.observe) node.append(el('div', { className: 'guide-step__observe', text: step.observe }));
    stepNodes.set(step.id, node);
    timeline.append(node);
  }

  root.append(timeline, panel);
  container.append(root);
  refresh();

  return {
    dispose: () => root.remove(),
    update: (patch) => {
      if (patch.activeStepId !== undefined) activeId = patch.activeStepId;
      if (patch.doneIds) { done.clear(); patch.doneIds.forEach((id) => done.add(id)); }
      refresh();
    },
  };
}
