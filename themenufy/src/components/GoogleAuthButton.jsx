// ✅ CORRECT WAY
import { FcGoogle } from "react-icons/fc";

const GoogleAuthButton = () => {
  
  return (
    <a href="http://localhost:5000/auth/google">
      <div className="bg-transparent border-0 rounded-full p-2 hover:bg-white/10 transition">
        <FcGoogle size={24} />
      </div>
    </a>
  );
};

export default GoogleAuthButton; // <-- THIS is important
