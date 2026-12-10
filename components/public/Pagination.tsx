import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  currentPage: number;
  totalPages: number;
  totalResults: number;
  pageSize: number;
  category?: string;
};

export default function Pagination({
  currentPage,
  totalPages,
  totalResults,
  pageSize,
  category = "",
}: Props) {
  if (totalResults === 0) return null;

  function pageLink(page: number) {
    const params = new URLSearchParams();

    if (category) {
      params.set("category", category);
    }

    if (page > 1) {
      params.set("page", String(page));
    }

    const query = params.toString();

    return query
      ? `/?${query}#latest`
      : "/#latest";
  }

  // GENERATE VISIBLE PAGE NUMBERS

  const visiblePages = new Set<number>();

  visiblePages.add(1);
  visiblePages.add(totalPages);

  for (
    let page = Math.max(1, currentPage - 2);
    page <= Math.min(totalPages, currentPage + 2);
    page++
  ) {
    visiblePages.add(page);
  }

  const sortedPages = Array.from(visiblePages).sort(
    (a, b) => a - b
  );

  const pages: (number | string)[] = [];

  sortedPages.forEach((page, index) => {
    if (
      index > 0 &&
      page - sortedPages[index - 1] > 1
    ) {
      pages.push(`ellipsis-${page}`);
    }

    pages.push(page);
  });

  const firstResult =
    (currentPage - 1) * pageSize + 1;

  const lastResult = Math.min(
    currentPage * pageSize,
    totalResults
  );

  return (
    <div className="kloptic-pagination">

      {/* ARTICLE COUNT */}

      <p className="pagination-summary">

        Showing {firstResult}–{lastResult} of{" "}
        {totalResults.toLocaleString("en-GB")}{" "}
        {totalResults === 1 ? "article" : "articles"}

      </p>

      {totalPages > 1 && (

        <>

          <nav
            className="pagination-controls"
            aria-label="Article pagination"
          >

            {/* PREVIOUS PAGE */}

            {currentPage > 1 ? (

              <Link
                href={pageLink(currentPage - 1)}
                className="pagination-button"
                aria-label="Previous page"
              >

                <ChevronLeft size={17} />

              </Link>

            ) : (

              <span
                className="pagination-button is-disabled"
                aria-disabled="true"
              >

                <ChevronLeft size={17} />

              </span>

            )}

            {/* PAGE NUMBERS */}

            {pages.map((page) => (

              typeof page === "number" ? (

                <Link
                  key={page}
                  href={pageLink(page)}
                  className={`pagination-button ${
                    currentPage === page
                      ? "is-active"
                      : ""
                  }`}
                  aria-current={
                    currentPage === page
                      ? "page"
                      : undefined
                  }
                  aria-label={`Page ${page}`}
                >

                  {page}

                </Link>

              ) : (

                <span
                  key={page}
                  className="pagination-ellipsis"
                >

                  …

                </span>

              )

            ))}

            {/* NEXT PAGE */}

            {currentPage < totalPages ? (

              <Link
                href={pageLink(currentPage + 1)}
                className="pagination-button"
                aria-label="Next page"
              >

                <ChevronRight size={17} />

              </Link>

            ) : (

              <span
                className="pagination-button is-disabled"
                aria-disabled="true"
              >

                <ChevronRight size={17} />

              </span>

            )}

          </nav>

          <p className="pagination-page-info">

            Page {currentPage} of {totalPages}

          </p>

        </>

      )}

    </div>
  );
}