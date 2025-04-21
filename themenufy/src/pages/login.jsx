import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/button";
import Footer from "../components/footer";
import GoogleAuthButton from "../components/GoogleAuthButton";
import FacebookAuthButton from "../components/FacebookAuthButton";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [show2FA, setShow2FA] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const response = await fetch("http://localhost:5000/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, token: token || undefined }),
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem("user", JSON.stringify(data.user)); // Stocke l'utilisateur dans localStorage
        localStorage.setItem("token", data.token); // Stocke le token dans localStorage
  
        // Redirige l'utilisateur vers la page d'accueil ou une autre page protégée
        navigate("/"); // Exemple de redirection vers la page d'accueil
      } else if (data.message === "2FA code required") {
        setShow2FA(true);
      } else {
        setError(data.message || "Login failed");
      }
    } catch (err) {
      setError("Server error, please try again later.");
    }
  };
  

  return (
    <div className="flex flex-col min-h-screen items-center justify-center px-4 sm:px-6 lg:px-8 relative">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat -z-10"
        style={{
          backgroundImage: "url('/login1.jpg')", // Ensure you have this image available
          backgroundColor: "red", // Red fallback color if image doesn't load
          boxShadow: "inset 0 0 0 2000px rgba(0, 0, 0, 0.5)", // Adds dark overlay for contrast
        }}
      />
      <div className="w-full max-w-sm sm:max-w-md bg-white/10 backdrop-blur-lg p-8 rounded-2xl shadow-lg">
        <div className="flex flex-col items-center mb-6">
          <img src="/logo.png" alt="Logo" className="w-20 h-20 mb-2" />
          <h1 className="text-2xl font-bold text-white">Sign In</h1>
        </div>
        {error && <p className="text-red-500 text-center mb-4">{error}</p>}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-white text-sm mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/10 text-white border border-gray-300/30 placeholder-gray-400 focus:ring-yellow-500 focus:border-yellow-500"
              placeholder="Enter your email"
              required
            />
          </div>
          <div>
            <label className="block text-white text-sm mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/10 text-white border border-gray-300/30 placeholder-gray-400 focus:ring-yellow-500 focus:border-yellow-500"
              placeholder="Enter your password"
              required
            />
          </div>
          {show2FA && (
            <div>
              <label className="block text-white text-sm mb-1">2FA Code</label>
              <input
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white/10 text-white border border-gray-300/30 placeholder-gray-400 focus:ring-yellow-500 focus:border-yellow-500"
                placeholder="Enter your 2FA code"
                required
              />
            </div>
          )}
          <div className="flex justify-between text-sm text-white">
            <label className="flex items-center">
              <input type="checkbox" className="mr-2" /> Remember me
            </label>
            <a href="/ResetPasswordEmail" className="text-yellow-500 hover:text-yellow-400">Forgot password?</a>
          </div>
          <Button
  style={{ backgroundColor: '#FA8072' }}
  className="w-full text-white font-semibold py-2 rounded-lg hover:bg-customSalmon/80 transition"
  type="submit"
>
  Sign in
</Button>



       
        </form>
        <div className="my-4 flex items-center">
          <div className="flex-grow h-px bg-white/30"></div>
          <span className="text-white text-sm px-3">or</span>
          <div className="flex-grow h-px bg-white/30"></div>
        </div>

        <div className="flex justify-center space-x-4 mt-4">
          <GoogleAuthButton />
          <FacebookAuthButton />
        </div>
        <div className="text-center mt-4 text-white text-sm">
          Don't have an account? <a href="/register" className="text-yellow-500 hover:text-yellow-400 font-medium">Create one</a>
        </div>
      </div>
    </div>
  );
}

export default Login;
