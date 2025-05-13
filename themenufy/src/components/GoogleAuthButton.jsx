// ✅ CORRECT WAY
import { FcGoogle } from "react-icons/fc";

// GoogleAuthButton.jsx
import { GoogleLogin } from '@react-oauth/google';
import axios from 'axios';

function GoogleAuthButton({ className }) {
  const handleSuccess = async (credentialResponse) => {
    try {
      const res = await axios.post('http://localhost:5000/api/users/oauth/google', {
        token: credentialResponse.credential,
      });

      localStorage.setItem('token', res.data.token);
      // redirect based on role
    } catch (err) {
      console.error('Google login error:', err);
    }
  };

  return (
    <div className={className}>
      <GoogleLogin onSuccess={handleSuccess} onError={() => console.log('Login Failed')} />
    </div>
  );
}



export default GoogleAuthButton; // <-- THIS is important
