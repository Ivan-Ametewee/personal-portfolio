import { formatDateRange } from '@/lib/formatters';
import type { Education } from '../education.types';

export function EducationList({ items }: { items: Education[] }) {
  return (
    <ol className="border-b">
      {items.map((item) => {
        const dates = formatDateRange(item.startDate, item.endDate);
        return (
          <li key={item.id} className="grid gap-2 border-t py-6 md:grid-cols-[12rem_1fr] md:gap-8">
            <p className="text-sm text-muted-foreground tabular-nums">{dates}</p>
            <div>
              <h3 className="text-lg font-semibold">{item.qualification}</h3>
              <p className="mt-1">{item.institution}</p>
              {(item.specialization || item.grade) && (
                <dl className="mt-3 grid gap-1 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-4">
                  {item.specialization && (
                    <>
                      <dt className="text-muted-foreground">Specialization</dt>
                      <dd>{item.specialization}</dd>
                    </>
                  )}
                  {item.grade && (
                    <>
                      <dt className="text-muted-foreground">Grade</dt>
                      <dd>{item.grade}</dd>
                    </>
                  )}
                </dl>
              )}
              {item.description && <p className="mt-3 max-w-reading text-muted-foreground">{item.description}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
