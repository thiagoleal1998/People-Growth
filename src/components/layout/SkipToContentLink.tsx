import { getTranslations } from "next-intl/server";

// Visually hidden until it receives keyboard focus (first Tab on any public
// page lands here) — lets a keyboard user jump straight past the utility
// bar + nav instead of tabbing through every link on every page load.
// Plain CSS :focus (not onFocus/onBlur) on purpose — this is a Server
// Component, and an inline event handler on a raw DOM element here would
// crash the page in production (RSC serialization failure).
export async function SkipToContentLink() {
  const t = await getTranslations("common");
  return (
    <>
      <a href="#main-content" className="skip-to-content-link">
        {t("skipToContent")}
      </a>
      <style>{`
        .skip-to-content-link {
          position: absolute;
          top: -3rem;
          left: 0.5rem;
          z-index: 9999;
          background-color: #315E9C;
          color: white;
          padding: 0.625rem 1.25rem;
          border-radius: 0 0 0.5rem 0.5rem;
          font-weight: 700;
          font-size: 0.875rem;
          text-decoration: none;
          transition: top 0.15s ease;
        }
        .skip-to-content-link:focus {
          top: 0;
        }
      `}</style>
    </>
  );
}
