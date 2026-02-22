import { createBrowserRouter } from "react-router-dom";
import { Layout } from "@/app/layout/Layout";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { HomePage } from "@/pages/HomePage";
import { LoginPage } from "@/pages/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { SnippetDetailPage } from "@/pages/SnippetDetailPage";
import { CreateSnippetPage } from "@/pages/CreateSnippetPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { UserSnippetsPage } from "@/pages/UserSnippetsPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      {
        path: "/",
        element: <HomePage />,
      },
      {
        path: "/login",
        element: <LoginPage />,
      },
      {
        path: "/register",
        element: <RegisterPage />,
      },
      {
        path: "/snippets/:id",
        element: <SnippetDetailPage />,
      },
      {
        path: "/users/:username",
        element: <UserSnippetsPage />,
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "/create",
            element: <CreateSnippetPage />,
          },
          {
            path: "/dashboard",
            element: <DashboardPage />,
          },
        ],
      },
      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
]);
