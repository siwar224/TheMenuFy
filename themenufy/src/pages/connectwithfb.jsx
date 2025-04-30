import { useState } from "react";
import { LoginSocialFacebook } from "reactjs-social-login";
import { FacebookLoginButton } from "react-social-login-buttons";

function ConnectWithFB() {
  const [profile, setProfile] = useState(null);

  return (
    <div className="flex justify-center items-center h-screen text-center">
      {!profile ? (
        <LoginSocialFacebook
          appId="4141515076170211" // Remplace "appId" par ton ID d'application Facebook
          onResolve={(response) => {
            console.log("Facebook login response:", response);
            if (response && response.data) {
              console.log("User data:", response.data);
              setProfile(response.data);
            } else {
              console.log("Response does not contain user data.");
            }
          }}
          onReject={(error) => {
            console.log("Error during Facebook login:", error);
          }}
        >
          <FacebookLoginButton className="mt-5" />
        </LoginSocialFacebook>
      ) : (
        ""
      )}

      {profile ? (
        <div>
          <h1>{profile.name}</h1>
          <img src={profile.picture.data.url} alt="Profile" />
        </div>
      ) : (
        ""
      )}
    </div>
  );
}

export default ConnectWithFB;
