import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./App.css";
import UrlProvider from "./context";
import AppLayout from "./layouts/AppLayout";
import Dashboard from "./pages/dashboard";
import Auth from "./pages/auth";
import LandinigPage from "./pages/landingpage";
import LinkPage from "./pages/link";
import RedirectLink from "./pages/redirectlink";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        path: "/",
        element: <LandinigPage />,
      },
      {
        path: "/Dashboard",
        element: <Dashboard />,
      },
      {
        path: "/auth",
        element: <Auth />,
      },
      {
        path: "/link/:id",
        element: <LinkPage />,
      },
      {
        path: "/:id",
        element: <RedirectLink />,
      },
    ],
  },
]);

function App() {
  return (
    <UrlProvider>
      <RouterProvider router={router} />
    </UrlProvider>
  );
}

export default App;