import React from "react";
import Navbar from "../../components/shared/Navbar";
import HeroBanner from "../../components/shared/HeroBanner";
import Servicebar from "../../components/shared/Servicebar";
import ShopByCategory from "../../components/shared/ShopByCategory";
import ProductTrending from "../../components/trendingProduct/ProductTrending";
import NewInProduct from "../../components/NewInProduct/NewInProduct";
import CollectionCard from "../../components/COLLECTION/CollectionCard";
import Footer from "../../components/FOOTER/Footer";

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

        <Footer />
      </div>
    </div>
  );
};

export default HomePage;
