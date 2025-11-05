import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import ChatInterface from './components/ChatInterface'
import AppointmentConfirmation from './components/AppointmentConfirmation'

const FAQ = {
  "hours": "We're open Mon–Fri 9AM–5PM, Sat 9AM–2PM.",
  "insurance": "We accept BlueCross, Aetna, Cigna, Medicare.",
  "parking": "Free parking behind the clinic.",
  "documents": "Bring ID and insurance card.",
  "cancellation": "Cancel 24h before to avoid fee."
}

export default function App() {
  const [messages, setMessages] = useState([
    { id: 1, text: "Hi! I'm your HealthCare Plus assistant. I'd be happy to help you schedule an appointment.", sender: "bot" }
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [flow, setFlow] = useState({ step: 'welcome' })
  const ref = useRef(null)

  useEffect(() => ref.current?.scrollIntoView({ behavior: "smooth" }), [messages])

  const addBot = (text, extra = {}) => {
    setMessages(p => [...p, { id: Date.now(), text, sender: "bot", ...extra }])
  }

  const answerFAQ = (q) => {
    const key = Object.keys(FAQ).find(k => q.includes(k))
    return key ? FAQ[key] : null
  }

  const extract = (msg) => {
    const name = msg.split(/email|phone|@|\d{3}/i)[0].trim()
    const email = msg.match(/[\w.-]+@[\w.-]+\.\w+/)?.[0]
    const phone = msg.match(/\d{10,}/)?.[0]
    return { name, email, phone: phone ? `+1${phone.slice(-10)}` : null }
  }

  const sendMessage = async () => {
    if (!input.trim()) return
    const msg = input.trim()
    setMessages(p => [...p, { id: Date.now(), text: msg, sender: "user" }])
    setInput('')
    setIsTyping(true)
    const lower = msg.toLowerCase()

    try {
      // FAQ ANYTIME
      const faq = answerFAQ(lower)
      if (faq && flow.step !== 'info') {
        addBot(faq)
        if (flow.step === 'done') setFlow({ step: 'welcome' })
        setIsTyping(false)
        return
      }

      // RESTART
      if (flow.step === 'done') {
        if (lower.includes('yes') || lower.includes('another')) {
          addBot("Great! Let's book another.")
          setFlow({ step: 'type' })
          addBot("What type?\n• General\n• Follow-up\n• Physical\n• Specialist")
        } else {
          addBot("Type anything to book or ask a question.")
        }
        setIsTyping(false)
        return
      }

      // FLOW
      if (flow.step === 'welcome') {
        if (lower.includes('appointment') || lower.includes('book')) {
          addBot("What type of appointment?\n• General Consultation (30 min)\n• Follow-up (15 min)\n• Physical Exam (45 min)\n• Specialist (60 min)")
          setFlow({ step: 'type' })
        }
      }

      else if (flow.step === 'type') {
        const type = lower.includes('general') ? 'consultation' :
                     lower.includes('follow') ? 'followup' :
                     lower.includes('physical') ? 'physical' : 'special'
        setFlow({ ...flow, type, step: 'date' })
        addBot("When? Try: tomorrow or 2024-01-17")
      }

      else if (flow.step === 'date') {
        const date = msg.match(/\d{4}-\d{2}-\d{2}/)?.[0] ||
                     (lower.includes('tomorrow') ? new Date(Date.now() + 86400000).toISOString().split('T')[0] : null)
        if (!date) {
          addBot("Please enter a date like 2024-01-17")
        } else {
          const res = await axios.get('/api/calendly/availability', { params: { date, appointment_type: flow.type } })
          const avail = res.data.available_slots.filter(s => s.available)
          if (avail.length === 0) {
            addBot(`No slots on ${date}. Try 2024-01-18?`)
          } else {
            addBot(`Available on ${date}:`, { slots: res.data })
            setFlow({ ...flow, date, step: 'slot' })
          }
        }
      }

      else if (flow.step === 'info') {
        const { name, email, phone } = extract(msg)
        if (!name || !email || !phone) {
          addBot("Please send: John Doe, john@gmail.com, 5551234567")
        } else {
          const res = await axios.post('/api/calendly/book', {
            appointment_type: flow.type,
            date: flow.date,
            start_time: flow.time,
            patient: { name, email, phone },
            reason: "Headache"
          })
          addBot(`Confirmed! Code: ${res.data.confirmation_code}`, { confirmation: res.data })
          addBot("Is there anything else?")
          setFlow({ step: 'done' })
        }
      }

    } catch (e) {
      addBot("Sorry, try again.")
    } finally {
      setIsTyping(false)
    }
  }

  const pickSlot = (slot) => {
    setFlow({ ...flow, time: slot.start_time, step: 'info' })
    addBot(`Selected: ${slot.start_time}\n\nNow send:\n• Name\n• Email\n• Phone`)
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 to-blue-700 p-6 text-white">
          <h1 className="text-3xl font-bold">HealthCare Plus</h1>
          <p>Your AI Scheduling Assistant</p>
        </div>

        <div className="h-96 md:h-[80vh] overflow-y-auto p-6 space-y-4 bg-gray-50">
          {messages.map(m => <ChatInterface key={m.id} message={m} onSlotSelect={pickSlot} />)}
          {isTyping && <div className="flex gap-2">
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
          </div>}
          <div ref={ref} />
        </div>

        {messages[messages.length-1]?.confirmation && 
          <AppointmentConfirmation data={messages[messages.length-1].confirmation} />
        }

        <div className="p-4 bg-white border-t">
          <div className="flex gap-3">
            <input value={input} onChange={e => setInput(e.target.value)}
              onKeyPress={e => e.key === 'Enter' && sendMessage()}
              placeholder="Ask anything..."
              className="flex-1 px-5 py-3 rounded-full border border-gray-300 focus:outline-none focus:border-indigo-500" />
            <button onClick={sendMessage} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-full font-medium">
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}