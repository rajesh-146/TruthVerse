function Button({ text, onClick, variant = "primary", type = "button" }) {
 const baseClasses =
  "rounded-xl px-6 py-3 font-semibold transition-all duration-300 hover:scale-105";

  const variants = {
  primary:
    "bg-purple-600 text-white shadow-lg shadow-purple-600/20 hover:bg-purple-700",

  secondary:
    "border border-purple-500 text-purple-400 hover:bg-purple-500 hover:text-white",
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