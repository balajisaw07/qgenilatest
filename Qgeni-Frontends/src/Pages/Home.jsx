// import TopHeader from "../Components/header/HeaderNew";
import Section1 from "./HomeAfterLogin/Section1";
import Section2 from "./HomeAfterLogin/Section2";
import Section3 from "./HomeAfterLogin/Section3";
import Section4 from "./HomeAfterLogin/Section4";
import Footer from "../Components/CourseDetails/Footer_Section/Footer/footer"
import Footerbottomarea from "../Components/CourseDetails/Footer_Section/BottomSection/BottomSection";


function HomePage() {
    return (
        <>
            {/* <TopHeader /> */}
            <Section1/>
            <Section2/>
            <Section3/>
            <Section4/>
            <Footer/>
            <Footerbottomarea/>
            
            
        </>
    );
}

export default HomePage;