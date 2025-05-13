// src/components/InputField.jsx
import React from "react";

const InputField = ({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  required = false,
  textarea = false, // 👈 NEW
}) => {
  return (
    <div>
      {label && (
        <label className="block text-white text-sm mb-1">
          {label}
        </label>
      )}
      {textarea ? (
        <textarea
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          rows={4} // default height
          className="w-full px-3 py-2 rounded-lg bg-white/10 text-white border border-gray-300/30 placeholder-gray-100 focus:ring-yellow-500 focus:border-yellow-500 resize-none"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className="w-full px-3 py-2 rounded-lg bg-white/10 text-white border border-gray-300/30 placeholder-gray-100 focus:ring-yellow-500 focus:border-yellow-500"
        />
      )}
    </div>
  );
};

export default InputField;
