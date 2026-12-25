import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Home } from "./pages/Home";
import { CreatePlan } from "./pages/CreatePlan";
import { PlanView } from "./pages/PlanView";
import { DayView } from "./pages/DayView";
import { Plans } from "./pages/Plans";
import { Settings } from "./pages/Settings";
import { Login } from "./pages/Login";
import { Signup } from "./pages/Signup";

export const router = createBrowserRouter([
  { path: "/login", Component: Login },
  { path: "/signup", Component: Signup },
  {
    Component: ProtectedRoute,
    children: [
      {
        path: "/",
        Component: Layout,
        children: [
          { index: true, Component: Home },
          { path: "create", Component: CreatePlan },
          { path: "plan/:id", Component: PlanView },
          { path: "plan/:id/day/:dayNumber", Component: DayView },
          { path: "plans", Component: Plans },
          { path: "settings", Component: Settings },
        ],
      },
    ],
  },
]);
