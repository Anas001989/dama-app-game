import { Route, Routes } from 'react-router'
import Board from './pages/Board.jsx'
import Home from './pages/Home.jsx'
import PlayWithDevice from './pages/PlayWithDevice.jsx'
import Settings from './pages/Settings.jsx'
import backg from './images/bg/wooden_bg.jpg'

function App() {
  return (
    <div className="base">
      <img className="bg" src={backg} alt="" />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/play-with-device" element={<PlayWithDevice />} />
        <Route path="/play-online" element={<Settings />} />
        <Route path="/two-players" element={<Board />} />
        <Route path="/demo" element={<Settings />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/info" element={<Settings />} />
        <Route path="/board" element={<Board />} />
      </Routes>
    </div>
  )
}

export default App
