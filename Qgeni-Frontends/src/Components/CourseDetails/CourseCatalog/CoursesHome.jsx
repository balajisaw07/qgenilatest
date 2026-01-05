import React from "react";
import Header from "./HeaderCourses";
import Section1 from "./Section1";
import Footer from "../Footer_Section/Footer/footer";
import Footerbottomarea from "../Footer_Section/BottomSection/BottomSection";

export default function CoursesHome() {
  return (
    <div>
      {/* <Header/> */}
      <Section1 />
      <Footer />
      <Footerbottomarea />
    </div>
  );
}
