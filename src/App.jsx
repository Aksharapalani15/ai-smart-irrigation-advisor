import { useState } from 'react'
import './App.css'
import { getRecommendation } from './api'

const cropOptions = ['Tomato', 'Rice', 'Wheat', 'Maize', 'Cotton']
const soilOptions = ['Loamy', 'Clay', 'Sandy', 'Silty']

const getFriendlyErrorMessage = (err) => {
  if (err?.response?.status >= 500) {
    return 'The irrigation service is temporarily unavailable. Please try again in a moment.'
  }

  if (err?.code === 'ERR_NETWORK' || err?.message === 'Network Error' || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return 'The backend is currently unavailable. Please make sure the server is running at http://127.0.0.1:8000 and try again.'
  }

  if (err?.response?.status === 400) {
    return 'The request could not be processed. Please check your inputs and try again.'
  }

  return 'We could not fetch your recommendation right now. Please try again in a moment.'
}

function App() {
  const [form, setForm] = useState({
    crop_name: 'Tomato',
    location: 'Chennai',
    soil_type: 'Loamy',
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const data = await getRecommendation(form)
      setResult(data)
    } catch (err) {
      setError(getFriendlyErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="app-shell">
      <section className="hero-card">
        <h1 className="hero-title">🌱 Smart Irrigation Advisor</h1>
        <p className="hero-subtitle">
          Grow smarter with AI-powered irrigation insights tailored to your crop, location, and soil.
        </p>
      </section>

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label>
            🌱 Crop
            <select name="crop_name" value={form.crop_name} onChange={handleChange}>
              {cropOptions.map((crop) => (
                <option key={crop} value={crop}>
                  {crop}
                </option>
              ))}
            </select>
          </label>

          <label>
            📍 Location
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="Enter location"
            />
          </label>

          <label>
            🌍 Soil
            <select name="soil_type" value={form.soil_type} onChange={handleChange}>
              {soilOptions.map((soil) => (
                <option key={soil} value={soil}>
                  {soil}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button type="submit" disabled={loading} className="submit-button">
          {loading ? (
            <span className="button-content">
              <span className="spinner" aria-hidden="true" />
              <span>Analyzing...</span>
            </span>
          ) : (
            '[ Get Recommendation ]'
          )}
        </button>
      </form>

      {error ? (
        <div className="error-card" role="alert" aria-live="polite">
          {error}
        </div>
      ) : null}

      {result ? (
        <section className="result-grid">
          <article className="result-card">
            <h3>☀️ Weather</h3>
            <p>
              {[
                result.weather?.description,
                result.weather?.temperature != null ? `${result.weather.temperature}°C` : null,
                result.weather?.humidity != null ? `Humidity ${result.weather.humidity}%` : null,
              ].filter(Boolean).join(' • ') || 'Weather details unavailable'}
            </p>
          </article>
          <article className="result-card">
            <h3>💧 Recommendation</h3>
            <p>{result.recommendation}</p>
          </article>
          <article className="result-card">
            <h3>🧠 Reasoning</h3>
            <p>{result.reasoning}</p>
          </article>
          <article className="result-card">
            <h3>⏰ Best Time</h3>
            <p>{result.best_time}</p>
          </article>
          <article className="result-card">
            <h3>🌿 Water Saving</h3>
            <p>{result.water_savings_estimate}</p>
          </article>
        </section>
      ) : null}
    </main>
  )
}

export default App
