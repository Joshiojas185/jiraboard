// import { useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { useAuth } from '../contexts/AuthContext';

// declare global {
//   interface Window {
//     google: any;
//   }
// }

// export const Login = () => {
//   const { user, login } = useAuth();
//   const navigate = useNavigate();

//   useEffect(() => {
//     if (user) {
//       navigate('/');
//       return;
//     }

//     const script = document.createElement('script');
//     script.src = 'https://accounts.google.com/gsi/client';
//     script.async = true;
//     script.defer = true;
//     document.body.appendChild(script);

//     script.onload = () => {
//       window.google.accounts.id.initialize({
//         client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID || '66449176523-brfmp9k38luah1vp9r6fns50831l2ke9.apps.googleusercontent.com',
//         callback: handleCredentialResponse,
//       });
//       window.google.accounts.id.renderButton(
//         document.getElementById('googleSignInDiv'),
//         { theme: 'outline', size: 'large', text: 'signin_with', width: 250 }
//       );
//     };

//     return () => {
//       document.body.removeChild(script);
//     };
//   }, [user]);

//   const handleCredentialResponse = async (response: any) => {
//     try {
//       const res = await fetch(`${import.meta.env.VITE_API_URL}/dev/auth`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ code: response.credential }),
//       });
//       const data = await res.json();
//       if (data.success) {
//         login(data.token, data.user);
//         navigate('/');
//       }
//     } catch (error) {
//       console.error('Login failed:', error);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center">
//       <div className="bg-white rounded-lg shadow-lg p-12 w-full max-w-md">
//         <h1 className="text-3xl font-bold text-center text-gray-900 mb-2">TaskBoard</h1>
//         <p className="text-center text-gray-600 mb-8">Sign in to manage your projects</p>
//         <div className="flex justify-center">
//           <div id="googleSignInDiv"></div>
//         </div>
//         <p className="text-xs text-center text-gray-500 mt-6">
//           By signing in, you agree to our Terms of Service
//         </p>
//       </div>
//     </div>
//   );
// };













import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

declare global {
  interface Window {
    google?: any;
  }
}

export const Login = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleGoogleLogin = () => {
    const google = window.google;
    if (!google?.accounts?.oauth2?.initCodeClient) {
      console.error('Google Identity Services not loaded');
      return;
    }

    const client = google.accounts.oauth2.initCodeClient({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID || '66449176523-brfmp9k38luah1vp9r6fns50831l2ke9.apps.googleusercontent.com',
      scope: 'openid email profile',
      ux_mode: 'popup',
      callback: async (response: any) => {
        if (response.code) {
          try {
            // This sends the "4/0Af..." style code your API expects
            const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
            const res = await fetch(`${apiUrl}/api/auth/google`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ code: response.code }),
            });
            
            const data = await res.json();
            if (data.success) {
              login(data.token, data.user);
              navigate('/');
            }
          } catch (error) {
            console.error('Login failed:', error);
          }
        }
      },
    });

    client.requestCode();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-lg p-12 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-2">TaskBoard</h1>
        <p className="text-center text-gray-600 mb-8">Sign in to manage your projects</p>
        
        <div className="flex justify-center">
          <button
            onClick={handleGoogleLogin}
            className="flex items-center justify-center space-x-3 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors w-full"
          >
            <img 
              src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" 
              alt="Google" 
              className="w-6 h-6" 
            />
            <span className="text-gray-700 font-medium">Sign in with Google</span>
          </button>
        </div>

        <p className="text-xs text-center text-gray-500 mt-6">
          By signing in, you agree to our Terms of Service
        </p>
      </div>
    </div>
  );
};