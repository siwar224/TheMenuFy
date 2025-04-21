// ✅ CORRECT WAY
import { FcGoogle } from "react-icons/fc";

const GoogleAuthButton = () => {
  
  return (
    <a href="http://localhost:5000/auth/google">
      <div className="w-12 h-12 flex items-center justify-center shadow hover:scale-105 transition cursor-pointer">
        <FcGoogle size={24} />
      </div>
    </a>
  );
};

export default GoogleAuthButton; // <-- THIS is important
