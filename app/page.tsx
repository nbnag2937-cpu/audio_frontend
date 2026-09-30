import Header from "@/components/Header";
import HomePageClient from "./HomePageClient";
import Footer from "@/components/Footer";
// import AdGateModal from "@/components/audio/AdGateModal";

function HomePage() {
  return (
    <>
      <Header />
      <HomePageClient />
      {/* <AdGateModal shopeeUrl="https://shop.tiktok.com/vn/pdp/gau-bong-tho-tai-dai-jellycat-bunny-thu-nhoi-bong-de-thuong/1730208955916323300" /> */}
      <Footer />
    </>
  );
}

export default HomePage;
