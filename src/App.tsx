import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Link } from 'react-router-dom'
import CoinDetailPage from './pages/CoinDetail'

interface Coin{
  id: string
  name: string
  symbol: string
  image : string
  current_price : number
  price_change_percentage_24h : number
  market_cap : number
  market_cap_rank : number
  total_volume : number
}

type Currency = 'usd' | 'eur' | 'inr'

function App() {
  const [coin, setCoins] = useState<Coin[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currency, setCurrency] = useState<Currency>('usd')
  const [favorite, setFavorite] = useState<string[]>([])
  const [showFavorites, setShowFavorites] = useState(false)

  

  const addFavorite = (id: string) => {
    if (!favorite.includes(id)) {
      setFavorite([...favorite, id])
    }
  }

  const removeFavorite = (id: string) => {
    setFavorite(favorite.filter(favId => favId !== id))
  }

  const currencySymbols = {
    usd: '$',
    eur: '€',
    inr: '₹'
    }

  const fetchCoins = async () : Promise<void> => {
    setLoading(true)
    setError(null)
    try{
      const response = await fetch(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=${currency}&order=market_cap_rank&per_page=20&page=1`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch coins')
      }
      const data = await response.json()
      setCoins(data)
      setLoading(false)
    } catch (error: any) {
      setError('Failed to fetch coins!')
      setLoading(false)   
    }
}
  useEffect(() => {
    fetchCoins()
    const interval = setInterval(fetchCoins, 60000) 
    return () => clearInterval(interval)
  }, [currency])

  const filteredCoins: Coin[] = coin
  .filter((coin: Coin) => showFavorites ? favorite.includes(coin.id) : true)
  .filter((coin: Coin) => 
    coin.name.toLowerCase().includes(search.toLowerCase()) || coin.symbol.toLowerCase().includes(search.toLowerCase()
    ))

  return(
    <BrowserRouter>
     <Routes>
        <Route path="/" element={
      <div className="container bg-gray-100 mx-auto p-4 min-h-screen max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center mt-8 mb-6 ">Crypto Tracker</h1>
        <input
          type="text"
          placeholder="Search by name or symbol"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full p-2 mb-4 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
      />
      {loading && <p className="text-center">Loading...</p>}
      {error && <p className="text-center text-red-500">{error}</p>}


      <div className="flex flex-between gap-2 mb-4">
  {(["usd", "eur", "inr"] as Currency[]).map((c) => (
    <button
      key={c}
      onClick={() => setCurrency(c)}
      className={`px-4 py-2 rounded-lg font-medium transition duration-200 ${
        currency === c 
          ? "bg-blue-500 text-white"      // active
          : "bg-white text-gray-600 hover:bg-gray-100"  // inactive
      }`}
    >
      {c.toUpperCase()}
    </button>
    ))
  }
  <button onClick={() => setShowFavorites(!showFavorites)} >
  {showFavorites ? 'Show All' : 'Show Favorites'}
  
</button>
</div>



      {filteredCoins.map((coin: Coin) => (
        <div key={coin.id} className="flex items-center justify-between p-4 mb-2 bg-white rounded shadow  hover:shadow-md transition duration-200">
         
         <div className="flex items-center gap-2">
          <button onClick={() => favorite.includes(coin.id) ? removeFavorite(coin.id) : addFavorite(coin.id)}>
            {favorite.includes(coin.id) ? '⭐' : '☆'}
          </button>
            <img src={coin.image} alt={coin.name} className="w-6 h-6 mr-2" />
            <span className="font-semibold">{coin.market_cap_rank}. </span>
           <Link to={`/coin/${coin.id}`} className="hover:text-blue-500 transition duration-200">
           {coin.name} ({coin.symbol.toUpperCase()})
           </Link>
          </div>

          <div className="text-right">
            <p>{currencySymbols[currency]}{coin.current_price.toLocaleString()}</p>
            <p className={coin.price_change_percentage_24h >= 0 ? 'text-green-500 font-bold' : 'text-red-500 font-bold'}>
              {coin.price_change_percentage_24h.toFixed(2)}%
            </p>
            <p className='text-gray-500 text-sm'>MCap: {currencySymbols[currency]}{coin.market_cap.toLocaleString()}</p>
            <p className='text-gray-500 text-sm'>Vol: {currencySymbols[currency]}{coin.total_volume.toLocaleString()}</p>
          </div>
        </div>
      ))} 
    </div>} />

    <Route path = "/coin/:id" element={<CoinDetailPage />} />
    </Routes>
    </BrowserRouter>
   )
      

}

export default App