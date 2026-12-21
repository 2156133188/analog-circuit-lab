import { listCourses, collectInputCells } from '../../src/course/index';

for (const c of listCourses()) {
  const cells = collectInputCells(c);
  console.log(
    JSON.stringify({
      id: c.meta.id,
      guide: c.guide.length,
      tables: c.report.tables.length,
      autoDemo: c.autoDemo.length,
      cells: cells.length,
      optionalConfigs: c.meta.optionalConfigs ?? [],
    }),
  );
}
