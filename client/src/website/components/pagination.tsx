import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

interface PaginationProps {
    recordsFiltered: number;
    limit: number;
    totalPages: number;
    currentPage_state: number;
    setCurrentPage_state: React.Dispatch<React.SetStateAction<{ [key: string]: number }>>;
    property_name: string;
}

let Pagination: React.FC<PaginationProps> = ({
    recordsFiltered,
    limit,
    totalPages,
    currentPage_state,
    setCurrentPage_state,
    property_name
}) => {
    console.log("current page",currentPage_state);
    if (!recordsFiltered || !totalPages || !currentPage_state) return null;

    const handlePrev = () => {
        if (currentPage_state > 1) {
            setCurrentPage_state((prev) => ({ ...prev, [property_name]: currentPage_state - 1 }));
            console.log(currentPage_state);
        }
    };

    const handleNext = () => {
        if (currentPage_state < totalPages) {
            setCurrentPage_state((prev) => ({ ...prev, [property_name]: currentPage_state + 1 }));
            console.log(currentPage_state);
        }
    };

    const renderPageNumbers = () => {
        const pages: (number | string)[] = [];
        const total = totalPages;
        const current = currentPage_state;

        if (total <= 5) {
            for (let i = 1; i <= total; i++) pages.push(i);
        } else {
            if (current <= 3) {
                pages.push(1, 2, 3, "...", total);
            } else if (current >= total - 2) {
                pages.push(1, "...", total - 2, total - 1, total);
            } else {
                pages.push(1, "...", current, "...", total);
            }
        }

        return pages.map((page, idx) =>
            typeof page === "number" ? (
                <button
                    key={idx}
                    onClick={() => setCurrentPage_state(prev => ({ ...prev, [property_name]: page }))}
                    className={`relative cursor-pointer inline-flex items-center justify-center w-10 h-10 text-sm font-semibold 
                ${currentPage_state === page
                            ? "bg-indigo-600 text-white"
                            : "text-gray-900 ring-1 ring-gray-300 ring-inset hover:bg-gray-50"
                        } focus:z-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600`}
                >
                    {page}
                </button>
            ) : (
                <span
                    key={idx}
                    className="relative inline-flex items-center justify-center w-10 h-10 text-sm font-semibold text-gray-700 ring-1 ring-gray-300 ring-inset"
                >
                    ...
                </span>
            )
        );
    };


    const startRecord = (currentPage_state - 1) * limit + 1;
    const endRecord = Math.min(currentPage_state * limit, recordsFiltered);

    return (
        <div className="flex items-center justify-between w-[100%] border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
            {/* Mobile View - Only Prev/Next Text Buttons */}
            <div className="flex flex-1 justify-between sm:hidden">
                <button
                    onClick={handlePrev}
                    disabled={currentPage_state === 1}
                    className={`relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium ${currentPage_state === 1
                        ? "text-gray-300 cursor-not-allowed"
                        : "text-gray-700 cursor-pointer hover:bg-gray-50"
                        }`}
                >
                    Previous
                </button>
                <button
                    onClick={handleNext}
                    disabled={currentPage_state === totalPages}
                    className={`relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium ${currentPage_state === totalPages
                        ? "text-gray-300 cursor-not-allowed"
                        : "text-gray-700 cursor-pointer hover:bg-gray-50"
                        }`}
                >
                    Next
                </button>
            </div>

            <div className="hidden flex justify-between sm:flex sm:flex-1 sm:items-center sm:justify-space-between">
                <div>
                    <p className="text-sm text-gray-700">
                        Showing <span className="font-medium">{startRecord}</span> to{" "}
                        <span className="font-medium">{endRecord}</span> of{" "}
                        <span className="font-medium">{recordsFiltered}</span> results
                    </p>
                </div>
                <div>
                    <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                        {/* Prev */}
                        <button
                            onClick={handlePrev}
                            disabled={currentPage_state === 1}
                            className={`relative inline-flex items-center rounded-l-md px-2 py-2 ring-1 ring-inset ring-gray-300 ${currentPage_state === 1
                                ? "text-gray-300 cursor-not-allowed"
                                : "text-gray-400 cursor-pointer hover:bg-gray-50"
                                } focus:z-20`}
                        >
                            <span className="sr-only">Previous</span>
                            <ChevronLeftIcon className="size-5" aria-hidden="true" />
                        </button>

                        {/* Page Numbers */}
                        {renderPageNumbers()}

                        {/* Next */}
                        <button
                            onClick={handleNext}
                            disabled={currentPage_state === totalPages}
                            className={`relative inline-flex items-center rounded-r-md px-2 py-2 ring-1 ring-inset ring-gray-300 ${currentPage_state === totalPages
                                ? "text-gray-300 cursor-not-allowed"
                                : "text-gray-400 cursor-pointer hover:bg-gray-50"
                                } focus:z-20`}
                        >
                            <span className="sr-only">Next</span>
                            <ChevronRightIcon className="size-5" aria-hidden="true" />
                        </button>
                    </nav>
                </div>
            </div>
        </div>
    );
}

export default Pagination;
