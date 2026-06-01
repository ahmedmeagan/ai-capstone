import './App.css'
import PlayerBar from './components/PlayerBar.jsx'
import EventCalendar from './components/EventCalendar.jsx'

function App() {
  return (
    <main className="app">
      <h1>Family Calendar</h1>
      <p>Track sports, school events, and birthday parties.</p>
      <PlayerBar />
      <EventCalendar />
    </main>
  )
}

export default App
