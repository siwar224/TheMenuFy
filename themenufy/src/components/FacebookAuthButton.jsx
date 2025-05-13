import { useState } from "react";
import { useNavigate } from "react-router-dom"; // Remplacer useHistory par useNavigate
import { LoginSocialFacebook } from "reactjs-social-login";

function FacebookAuthButton() {
  const [profile, setProfile] = useState(null);
  const navigate = useNavigate(); // Utiliser useNavigate pour la redirection

  // Fonction pour gérer la connexion Facebook
  const handleLoginSuccess = async (response) => {
    console.log("Facebook login response:", response);
    
    if (response && response.data) {
      console.log("User data:", response.data);
      setProfile(response.data);

      const facebookAccessToken = response.data.accessToken;

      try {
        // Envoie du token d'accès au backend pour la validation et l'enregistrement
        const res = await fetch('http://localhost:5000/api/users/facebook', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            access_token: facebookAccessToken,
          }),
        });

        // Vérifie si la réponse est bien en JSON
        if (!res.ok) {
          throw new Error('Failed to authenticate with backend');
        }

        const data = await res.json();
        console.log('Backend response:', data);

        if (data.token && data.user) {
          // Stocker le token si nécessaire, par exemple dans localStorage
          localStorage.setItem('authToken', data.token);
          // Redirige vers la page d'accueil après une connexion réussie
          navigate("/");
        } else {
          console.log('Error during backend authentication');
          alert("There was an issue during the authentication process. Please try again.");
        }
      } catch (error) {
        console.error('Error during authentication:', error);
        alert("Error during authentication. Please try again.");
      }
    } else {
      console.log("Response does not contain user data.");
      alert("Facebook response is missing user data.");
    }
  };

  return (
    <div className="justify-center items-center text-center">
      {!profile ? (
        <LoginSocialFacebook
          appId="4141515076170211" // Remplace "appId" par ton ID d'application Facebook
          onResolve={handleLoginSuccess} // Gère la connexion et la redirection
          onReject={(error) => {
            console.log("Error during Facebook login:", error);
            alert("Error during Facebook login. Please try again.");
          }}
        >
          <button
            className="bg-transparent border-0 rounded-full p-2 hover:bg-white/10 transition"
            title="Sign in with Facebook"
          >
            <img src="/facebook-icon.png" alt="Facebook" className="w-6 h-6" />
          </button>
        </LoginSocialFacebook>
      ) : (
        <div>
          <p>Welcome, {profile.name}</p>
          <button onClick={() => setProfile(null)}>Logout</button>
        </div>
      )}
    </div>
  );
}

export default FacebookAuthButton;
