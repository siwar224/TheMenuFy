import React from "react";

const Button = ({ children, className, selected, ...props }) => {
  return (
    <button
      className={`font-semibold py-3 px-6 rounded-full transition-all duration-300 
        ${selected ? "bg-red-500 text-white" : "bg-red-400 text-white"}
        hover:bg-red-500 hover:text-white ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
