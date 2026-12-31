import Header from "@/components/Header";
import HomePageClient from "./HomePageClient";
import Footer from "@/components/Footer";
import CategoryLinks from "@/components/catalog/CategoryLinks";
import NewYearBanner from "@/components/event/NewYearBanner";
import CategorySection from "@/components/catalog/CategorySection";
// import AdGateModal from "@/components/audio/AdGateModal";

// Danh muc do super admin thay doi bat ky luc nao
export const dynamic = "force-dynamic";

function HomePage() {
  return (
    <>
      <Header />
      <CategoryLinks />
      <NewYearBanner />
      <HomePageClient />
      {/* <AdGateModal shopeeUrl="https://shop.tiktok.com/vn/pdp/gau-bong-tho-tai-dai-jellycat-bunny-thu-nhoi-bong-de-thuong/1730208955916323300" /> */}
      <CategorySection />
      <Footer />
    </>
  );
}

export default HomePage;
