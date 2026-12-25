/** Lane 4 UI 组件出口（原生 TS + DOM/CSS，无框架）。 */
export { mountCourseCards } from './course-cards';
export { mountHandoutReader } from './handout-reader';
export { mountReportReader, draftKey, serializeDraft, parseDraft } from './report-reader';
export type { ReportReaderHandle, ReportReaderProps } from './report-reader';
export { mountReportReview } from './report-review';
export { mountGuideTimeline } from './guide-timeline';
export { mountChipHint } from './chip-hint';
export type { ChipAction, ChipHintHandle, ChipHintProps, ChipBus, ChipBusEventMap } from './chip-hint';
