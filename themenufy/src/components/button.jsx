import React from "react";

const Button = ({ children, className, selected, ...props }) => {
  return (
    <button
      className={`font-semibold py-3 px-6 rounded-full transition-all duration-300 
        ${selected ? "bg-yellow-700 text-white" : "bg-yellow-500 text-white"}
        hover:bg-yellow-700 hover:text-white ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
