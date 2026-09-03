import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";

import { loginUser } from "../services/authService";
import AuthContext from "../context/AuthContextValue";

function Login() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = await loginUser(formData);

      login(data.user, data.token);

      localStorage.setItem("username", data.user.username);

      navigate("/dashboard");
    } catch (error) {
      alert(error.response?.data?.message || "Login Failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950">
      <form
        onSubmit={handleSubmit}
        className="w-[400px] rounded-xl bg-slate-900 p-8"
      >
        <h1 className="mb-8 text-center text-3xl font-bold text-white">
          Login
        </h1>

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          className="mb-4 w-full rounded bg-slate-800 p-3 text-white outline-none"
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          className="mb-6 w-full rounded bg-slate-800 p-3 text-white outline-none"
          required
        />

        <button
          type="submit"
          className="w-full rounded bg-purple-600 py-3 font-semibold text-white hover:bg-purple-700"
        >
          Login
        </button>

        <p className="mt-6 text-center text-slate-400">
          Don't have an account?

          <button
            type="button"
            onClick={() => navigate("/register")}
            className="ml-2 text-purple-500 hover:text-purple-400"
          >
            Register
          </button>
        </p>
      </form>
    </div>
  );
}

export default Login;