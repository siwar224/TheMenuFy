import React from "react";
import BlurContainer from "./blurContainer";

const PageLayout = ({ children, title }) => {
  return (
    <div className="relative min-h-screen py-20 px-6 lg:px-16">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/bg.jpg')",
          boxShadow: "inset 0 0 0 2000px rgba(0,0,0,0.4)",
        }}
      />
      <div className="relative z-10 max-w-7xl mx-auto">
        <BlurContainer className="p-6 rounded-2xl">
          {title && (
            <h1 className="text-5xl font-light text-white mb-12 text-center font-poppins tracking-tight leading-relaxed">
              {title}
            </h1>
          )}
          {children}
        </BlurContainer>
      </div>
    </div>
  );
};

export default PageLayout;
