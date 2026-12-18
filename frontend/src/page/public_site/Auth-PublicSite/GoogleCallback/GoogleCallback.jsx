import React, { useEffect, useState } from "react";

import { useAuth } from "@/feature/context/AuthContext";
import {useNavigate, useSearchParams } from "react-router-dom";
import { DotsRing } from "@/components/dots-ring";

const GoogleCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const { loginPublicWithToken } = useAuth();

  const [loading, setLoding] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      navigate("/login", { replace: true });

      return;
    }

    const completeGooglelogin = async () => {
      try {
        const user = await loginPublicWithToken(token);
        const role = String(user?.role ?? "").toLowerCase();

        navigate(role === "admin" ? "/admin/dashboard" : "/home", {
          replace: true,
        });
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Google login failed. Please try again.",
        );

        navigate("/login", { replace: true });
      } finally {
        setLoding(false);
      }
    };

    completeGooglelogin();
  }, [token, navigate, loginPublicWithToken]);

  return <div>{loading ? <DotsRing /> : error}</div>;
};

export default GoogleCallback;
