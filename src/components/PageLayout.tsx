import React from "react";
import { Navigation } from "./Navigation";
import { MotionConfig } from "framer-motion";

interface PageLayoutProps {
  children: React.ReactNode;
  className?: string;
}

export const PageLayout: React.FC<PageLayoutProps> = ({
  children,
  className = "",
}) => {
  return (
    <div className="site-frame min-h-screen bg-white text-stone-900 font-sans selection:bg-terracotta-200">
      <MotionConfig reducedMotion="user">
        <Navigation>
          {/* Main Content Container */}
          <main
            id="main-content"
            tabIndex={-1}
            className={`
        relative
        w-full
        max-w-full
        md:max-w-2xl
        lg:max-w-4xl
        xl:max-w-6xl
        mx-auto
        px-4
        pb-[calc(6rem+env(safe-area-inset-bottom))]
        md:pb-12
        pt-6
        md:pt-8
        focus-visible:outline
        focus-visible:outline-2
        focus-visible:outline-terracotta-700
        ${className}
      `}
          >
            {children}
          </main>
        </Navigation>
      </MotionConfig>
    </div>
  );
};
