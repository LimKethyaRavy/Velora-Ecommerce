
import React, { createContext, useEffect, useState } from "react";
import { getCategory } from "@/service/categoryService";

export const CategoryContext = createContext();

export const CategoryProvider = ({ children }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCategory = async () => {
    try {
      setLoading(true);
      setError(null);

      // Step 1: Fetch the first page
      const firstResponse = await getCategory({
        page: 1,
        search: "",
      });

      const firstPage = firstResponse?.data ?? firstResponse;

      const firstRows = Array.isArray(firstPage?.data)
        ? firstPage.data
        : Array.isArray(firstPage)
          ? firstPage
          : [];

   
      const lastPage = Number(firstPage?.last_page ?? 1);

   
      const remainingResponses = await Promise.all(
        Array.from({ length: Math.max(0, lastPage - 1) }, (_, index) =>
          getCategory({
            page: index + 2,
            search: "",
          })
        )
      );

      
      const allCategories = [
        ...firstRows,
        ...remainingResponses.flatMap((response) => {
          const page = response?.data ?? response;

          return Array.isArray(page?.data) ? page.data : [];
        }),
      ];

      setCategories(allCategories);

    } catch (error) {
      console.error("Category fetching error:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategory();
  }, []);

  return (
    <CategoryContext.Provider
      value={{ categories, loading, error, fetchCategory }}
    >
      {children}
    </CategoryContext.Provider>
  );
};

export default CategoryContext;
