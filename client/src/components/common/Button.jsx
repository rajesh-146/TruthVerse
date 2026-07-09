function Button({ text, onClick, variant = "primary", type = "button" }) {
  const baseClasses =
    "px-6 py-3 rounded-lg font-semibold transition-all duration-300";

  const variants = {
    primary: "bg-purple-600 text-white hover:bg-purple-700",
    secondary:
      "bg-transparent border border-purple-500 text-purple-500 hover:bg-purple-500 hover:text-white",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      className={`${baseClasses} ${variants[variant]}`}
    >
      {text}
    </button>
  );
}

export default Button;