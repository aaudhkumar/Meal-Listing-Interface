import { useEffect, useState } from "react";

const PAGE_SIZE = 12;

function App() {
  const [meals, setMeals] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    const loadMeals = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const url = new URL("https://api.freeapi.app/api/v1/public/meals");
        url.searchParams.set("page", page);
        url.searchParams.set("limit", PAGE_SIZE);

        const response = await fetch(url);
        if (!response.ok) {
          throw new Error("Unable to fetch meals.");
        }

        const payload = await response.json();
        if (ignore) {
          return;
        }

        const data = payload?.data ?? payload;
        const nextMeals = data?.data ?? data?.meals ?? data ?? [];
        setMeals(Array.isArray(nextMeals) ? nextMeals : []);
        setTotalPages(
          payload?.data?.totalPages ??
            payload?.data?.total_pages ??
            payload?.totalPages ??
            null,
        );
      } catch (err) {
        if (!ignore) {
          setError(err?.message || "Something went wrong.");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    loadMeals();

    return () => {
      ignore = true;
    };
  }, [page]);

  const pageButtons = Array.from(
    { length: totalPages || 1 },
    (_, index) => index + 1,
  );
  const canGoBack = page > 1;
  const canGoForward = totalPages
    ? page < totalPages
    : meals.length === PAGE_SIZE;

  return (
    <div className="app">
      <header className="hero">
        <div className="hero__content">
          <p className="hero__eyebrow">Meal Library</p>
          <h1>Discover meals worth cooking tonight.</h1>
          <p className="hero__subtitle">
            Browse curated meals with clear tags, nutrition hints, and quick
            context. Use the page controls to keep exploring.
          </p>
        </div>
        <div className="hero__stats">
          <div>
            <span className="hero__label">Page</span>
            <strong>{page}</strong>
          </div>
          <div>
            <span className="hero__label">Showing</span>
            <strong>{meals.length}</strong>
          </div>
          <div>
            <span className="hero__label">Status</span>
            <strong>{isLoading ? "Loading" : "Ready"}</strong>
          </div>
        </div>
      </header>

      <section className="panel">
        <div className="panel__header">
          <h2>Meals</h2>
          <div className="panel__meta">
            <span>
              {totalPages ? `Page ${page} of ${totalPages}` : `Page ${page}`}
            </span>
          </div>
        </div>

        {error ? <div className="state state--error">{error}</div> : null}

        {isLoading ? (
          <div className="grid">
            {Array.from({ length: PAGE_SIZE }).map((_, index) => (
              <div className="card card--skeleton" key={`skeleton-${index}`} />
            ))}
          </div>
        ) : (
          <div className="grid">
            {meals.map((meal) => {
              const title =
                meal?.name || meal?.title || meal?.strMeal || "Untitled meal";
              const image =
                meal?.image ||
                meal?.imageUrl ||
                meal?.thumbnail ||
                meal?.strMealThumb ||
                "";
              const category =
                meal?.category || meal?.strCategory || "Chef special";
              const area = meal?.area || meal?.strArea || "Global";
              const calories = meal?.calories || meal?.nutrition?.calories;
              const protein = meal?.protein || meal?.nutrition?.protein;
              const carbs =
                meal?.carbs || meal?.carbohydrates || meal?.nutrition?.carbs;
              const fat = meal?.fat || meal?.nutrition?.fat;
              const nutritionText =
                [
                  calories ? `${calories} kcal` : null,
                  protein ? `P${protein}` : null,
                  carbs ? `C${carbs}` : null,
                  fat ? `F${fat}` : null,
                ]
                  .filter(Boolean)
                  .join(" • ") || "Nutrition n/a";

              return (
                <article className="card" key={meal?.id || title}>
                  <div className="card__media">
                    {image ? (
                      <img src={image} alt={title} loading="lazy" />
                    ) : (
                      <div className="card__placeholder">No image</div>
                    )}
                  </div>
                  <div className="card__body">
                    <div className="card__tags">
                      <span>{category}</span>
                      <span>{area}</span>
                    </div>
                    <h3>{title}</h3>
                    <p>
                      {meal?.description ||
                        meal?.strInstructions?.slice(0, 120) ||
                        "Tap to explore ingredients and steps."}
                    </p>
                    <div className="card__footer">
                      <span>{nutritionText}</span>
                      <span>{meal?.time || meal?.prepTime || "30-45 min"}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <nav className="pagination" aria-label="Pagination">
        <button type="button" onClick={() => setPage(1)} disabled={!canGoBack}>
          First
        </button>
        <button
          type="button"
          onClick={() => setPage((prev) => Math.max(1, prev - 1))}
          disabled={!canGoBack}
        >
          Prev
        </button>

        <div className="pagination__pages">
          {pageButtons.map((value) => {
            return (
              <button
                type="button"
                key={value}
                className={value === page ? "is-active" : ""}
                onClick={() => setPage(value)}
              >
                {value}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setPage((prev) => prev + 1)}
          disabled={!canGoForward}
        >
          Next
        </button>
        <button
          type="button"
          onClick={() => totalPages && setPage(totalPages)}
          disabled={!totalPages || page === totalPages}
        >
          Last
        </button>
      </nav>
    </div>
  );
}

export default App;
