import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/feature/context/AuthContext";
import { DotsRing } from "@/components/dots-ring";
const FacebookCallBack = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const { loginPublicWithToken } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      navigate("/login", { replace: true });

      return;
    }

    const compoleteFacebookLogin = async () => {
      try {
        const user = await loginPublicWithToken(token);
        const role = String(user?.role ?? "").toLowerCase();

        navigate(role === "admin" ? "/admin/dashboard" : "/home", {
          replace: true,
        });
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Facebook login failed. Please try again.",
        );

        navigate("/login", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    compoleteFacebookLogin();
  }, [token, navigate, loginPublicWithToken]);
  return <div>{loading ? <DotsRing /> : error}</div>;
};

export default FacebookCallBack;
