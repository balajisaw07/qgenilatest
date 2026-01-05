import React from 'react'
// import Header from './Header'
import Section1 from './Section1'
import Section2 from './Section2'
import Section3 from './Section3'
import Section4 from './Section4'
import Section5 from './Section5'
import Footer from "../../Components/CourseDetails/Footer_Section/Footer/footer"
import Footerbottomarea from "../../Components/CourseDetails/Footer_Section/BottomSection/BottomSection";

export default function Home2() {
  return (
    <>
    <div className="bg-[#f2f2f2]">
        {/* <Header/> */}
        <Section1/>
        <Section2/>
        <Section3/>
        <Section4/>
        <Section5/>
        <Footer/>
        <Footerbottomarea/>
    </div>
    </>
  )
}
