import { createBrowserRouter } from "react-router-dom";
import Register from "./features/auth/pages/Register";
import Login from "./features/auth/pages/Login";
import Protected from "./features/auth/components/protected";
import Home from "./features/interview/pages/Home";
import Interview from "./features/interview/pages/interview";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/",
    element: <Protected><Home /></Protected>
  },
  {
    path:"/interview/:interviewId",
    element:<Protected><Interview /></Protected>
  }
  ,
  {
    // allow visiting /interview without id
    path: "/interview",
    element: <Protected><Interview /></Protected>
  },
  {
    // handle capitalized variant
    path: "/Interview",
    element: <Protected><Interview /></Protected>
  }
  
]);