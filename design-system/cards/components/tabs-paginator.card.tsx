// @dsCard group="Navigation" name="Tabs and paginator" subtitle="Tabs with counts and an unsaved mark, Paginator" viewport="760x200" covers="Tabs Paginator"

import { Paginator, Tabs } from "@nicertravel/ui";
import { useState } from "react";

export default function TabsPaginatorCard() {
  const [page, setPage] = useState(1);

  return (
    <>
      <Tabs
        tabs={[
          { count: 12, label: "Upcoming", onClick: () => null },
          { label: "Traveling", onClick: () => null },
          { label: "Past", onClick: () => null },
          { label: "Drafts", mark: true, onClick: () => null },
        ]}
      />
      <Paginator
        currentPage={page}
        onNextPage={() => setPage((current) => Math.min(current + 1, 4))}
        onPageChange={setPage}
        onPrevPage={() => setPage((current) => Math.max(current - 1, 1))}
        resultsPerPage={5}
        totalPages={4}
        totalResults={18}
      />
    </>
  );
}
