import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import AboutMe from '../components/AboutMe'
import StatsCounter from '../components/StatsCounter'
import Services from '../components/Services'
import TechStack from '../components/TechStack'
import Experience from '../components/Experience'
import Education from '../components/Education'
import Projects from '../components/Projects'
import Contact from '../components/Contact'
import Footer from '../components/Footer'

export default function Home() {
  return (
    <div className="min-h-screen relative z-10">
      <Navbar />
      <Hero />
      <AboutMe />
      <StatsCounter />
      <Services />
      <TechStack />
      <Experience />
      <Education />
      <Projects />
      <Contact />
      <Footer />
    </div>
  )
}
