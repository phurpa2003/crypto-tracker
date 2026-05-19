import {useState, useEffect} from 'react'
import { Link, useParams } from 'react-router-dom'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'



interface CoinDetail {
  id: string        
  name : string 
  symbol : string 
  image :{
    large : string
  }
  market_cap_rank : number
  description : {
    en : string
  }
  market_data : {
    current_price : {
      usd : number
      eur : number
      inr : number
    }
    price_change_percentage_24h : number
    market_cap : {
        usd : number
        eur : number
        inr : number
  }
}
}
function CoinDetailPage() {
const [coin, setCoin] = useState<CoinDetail | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const { id } = useParams<{ id: string }>()
    const [chartData, setChartData] = useState<{date: string, price: number}[]>([])

const fetchCoin = async () : Promise<void> => {
    setLoading(true) 
    setError(null)
        try{
            const response = await fetch(`https://api.coingecko.com/api/v3/coins/${id}`)
            if (!response.ok) {
                throw new Error('Failed to fetch coin data')
            }
            const data = await response.json()
            setCoin(data)

            const chartResponse = await fetch(`https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=usd&days=7`)
            const chartJson = await chartResponse.json()
            const formatted = chartJson.prices.map(([timestamp, price]: [number, number]) => ({
            date: new Date(timestamp).toLocaleDateString(),
            price: Math.round(price)
            }))
            setChartData(formatted)
        } catch (err) {
            setError('Failed to fetch coin data')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
    fetchCoin()
  }, [])
        return (
            <div className="container bg-gray-100 mx-auto p-4 min-h-screen max-w-4xl">
                {loading && <p>Loading...</p>}
                {error && <p className="text-red-500">{error}</p>}
                {coin && (
                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <Link to="/" className="text-blue-500 hover:underline mb-4 inline-block">← Back to Home</Link>
                        <div className="flex flex-col items-center text-center gap-4">
                            <img src={coin.image.large} alt={coin.name} className="w-24 h-24" />
                            <h1 className="text-3xl font-bold">{coin.name} ({coin.symbol.toUpperCase()})</h1>
                            <p className="text-2xl font-bold">${coin.market_data.current_price.usd.toLocaleString()}</p>
                            <p className={coin.market_data.price_change_percentage_24h >= 0 ? 'text-green-500 font-bold text-xl' : 'text-red-500 font-bold text-xl'}>
                            {coin.market_data.price_change_percentage_24h.toFixed(2)}%
                            </p>
                            <p className="text-gray-500">Market Cap: ${coin.market_data.market_cap.usd.toLocaleString()}</p>
                            {coin.description.en && (
                            <div 
                                className="text-gray-600 text-sm leading-relaxed text-left mt-4"
                                dangerouslySetInnerHTML={{ __html: coin.description.en.split('. ').slice(0, 3).join('. ') + '.' }}
                            />)}
                        </div>
                        <div className="w-full mt-6">
                            <h2 className="text-xl font-bold mb-4 text-center">7 Day Price Chart</h2>
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={chartData}>
                                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                                <YAxis domain={['auto', 'auto']} tick={{ fontSize: 12 }} />
                                <Tooltip />
                                <Line 
                                    type="monotone" 
                                    dataKey="price" 
                                    stroke="#3b82f6" 
                                    dot={false}
                                    strokeWidth={2}
                                />
                                </LineChart>
                             </ResponsiveContainer>
                        </div>
                    </div>
                    
                    
                )}
            </div>
        )}

export default CoinDetailPage