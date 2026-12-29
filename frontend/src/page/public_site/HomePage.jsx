import React from "react";
import HeroBanner from "../../components/shared/HeroBanner";
import Servicebar from "../../components/shared/Servicebar";
import ShopByCategory from "../../components/shared/ShopByCategory";
import ProductTrending from "../../components/trendingProduct/ProductTrending";
import NewInProduct from "../../components/NewInProduct/NewInProduct";
import CollectionCard from "../../components/COLLECTION/CollectionCard";

const HomePage = () => {
  return (
    <div>
      <div>
        <HeroBanner />

        <Servicebar />

        <ShopByCategory />

        <ProductTrending />

        <NewInProduct />

        <CollectionCard />
      </div>
    </div>
  );
};

export default HomePage;
