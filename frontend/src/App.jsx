import './App.css'
import Home from "./pages/Home";
import { LanguageProvider } from "./i18n/LanguageContext";
import { GoogleOAuthProvider } from "@react-oauth/google";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

export default function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <LanguageProvider>
        <Home />
      </LanguageProvider>
    </GoogleOAuthProvider>
  );
}
