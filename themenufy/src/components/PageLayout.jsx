import React from "react";
import BlurContainer from "./blurContainer";
import Footer from "./footer"

const PageLayout = ({ children, title }) => {
  return (
    <div className="relative min-h-[calc(100vh-6rem)] pt-20 py-5 px-6 lg:px-16">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 bg-[url('/bg.jpg')] bg-cover bg-center bg-no-repeat after:content-[''] after:absolute after:inset-0 after:bg-black/40" />

      {/* Foreground Content */}
      <div className="relative z-10 max-w-7xl mx-auto">
        <BlurContainer className="p-6 rounded-2xl">
          {title && (
            <h1 className="text-5xl font-light text-white mb-12 text-center font-poppins tracking-tight leading-relaxed">
              {title}
            </h1>
          )}
          {children}
        </BlurContainer>
              <Footer />
      </div>

    </div>
  );
};

export default PageLayout;
