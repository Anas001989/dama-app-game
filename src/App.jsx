import { Route, Routes } from 'react-router'
import Board from './pages/Board.jsx'
import ComingSoon from './pages/ComingSoon.jsx'
import Demo from './pages/Demo.jsx'
import Home from './pages/Home.jsx'
import PlayWithDevice from './pages/PlayWithDevice.jsx'
import backg from './images/bg/wooden_bg.jpg'

function App() {
  return (
    <div className="base">
      <img className="bg" src={backg} alt="" />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/play-with-device" element={<PlayWithDevice />} />
        <Route path="/play-online" element={<ComingSoon title="Play Online" />} />
        <Route path="/two-players" element={<Board />} />
        <Route path="/demo" element={<Demo />} />
        <Route path="/settings" element={<ComingSoon title="Settings" />} />
        <Route path="/info" element={<ComingSoon title="Info" />} />
        <Route path="/board" element={<Board />} />
      </Routes>
    </div>
  )
}

export default App
