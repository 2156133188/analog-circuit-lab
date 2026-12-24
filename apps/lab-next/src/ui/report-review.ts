import type { CourseSpec, ScoreResult } from '../course/types';
import { collectInputCells } from '../course/index';
import { el } from './dom';
import './styles.css';

export interface ReportReviewProps {
  course: CourseSpec;
  result: ScoreResult;
  values: Record<string, unknown>;
  onRedo: () => void;
  onSubmit?: () => void;
}

export interface ReportReviewHandle {
  dispose: () => void;
}

/** 提交 / 复核视图：评分明细、错项提示、重做与再次提交。 */
export function mountReportReview(container: HTMLElement, props: ReportReviewProps): ReportReviewHandle {
  const root = el('div', { className: 'lab-ui-root review-panel' });
  const { result } = props;

  const summary = el('div', { className: 'review-summary' });
  summary.append(
    el('div', {
      className: `review-summary__score ${result.passed ? 'review-summary__passed' : 'review-summary__failed'}`,
      text: `${result.total} / ${result.max}`,
    }),
    el('div', {
      className: 'review-summary__meta',
      text: result.passed ? '已达到通过标准（≥70%）' : '未达到通过标准（≥70%），请按错项提示重做',
    }),
  );

  const list = el('div', { className: 'review-items' });
  const scored = new Map(collectInputCells(props.course).map((c) => [c.key, c]));
  for (const item of result.items) {
    const current = props.values[item.id];
    const detail = item.ok
      ? item.detail ?? '通过'
      : `${item.detail ?? '未通过'}${current !== undefined && current !== null && String(current) !== '' ? `（当前：${String(current)}）` : ''}`;
    list.append(
      el('div', { className: `review-item ${item.ok ? 'review-item--ok' : 'review-item--bad'}` }, [
        el('div', { className: 'review-item__label', text: item.label }),
        el('div', { className: 'review-item__detail', text: detail }),
      ]),
    );
  }
  if (!result.items.length) {
    list.append(el('div', { className: 'review-item__detail', text: '本课程暂无可评分记录项。' }));
  }

  const actions = el('div', { className: 'review-actions' });
  const redoBtn = el('button', { className: 'lab-btn', text: '返回修改', onClick: () => props.onRedo() });
  actions.append(redoBtn);
  if (props.onSubmit) {
    actions.append(el('button', { className: 'lab-btn lab-btn--primary', text: '确认提交', onClick: () => props.onSubmit!() }));
  }

  root.append(summary, list, actions);
  container.append(root);
  return { dispose: () => root.remove() };
}
